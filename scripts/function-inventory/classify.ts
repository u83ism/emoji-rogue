// Collects every named function under src/ (tests excluded) and classifies it by
// what its body does, not by its name — the material for the review-function-names
// skill. Heuristic, not a proof: see the limits written into the generated document.

import { join } from "node:path";
import {
	type AstNode,
	bindingNames,
	child,
	isNode,
	nameOf,
	walk,
} from "./ast.ts";
import {
	collectSourceFiles,
	type Found,
	findFunctions,
} from "./findFunctions.ts";

export type Verdict =
	| "副作用"
	| "副作用(間接)"
	| "フック"
	| "画面の状態"
	| "外側を書き換え"
	| "純粋";

export interface FunctionEntry {
	readonly name: string;
	readonly file: string;
	readonly line: number;
	readonly scope: string;
	readonly returnType: string;
	readonly verdict: Verdict;
	readonly evidence: string;
}

const WORLD_GLOBALS = new Set([
	"process",
	"console",
	"window",
	"document",
	"localStorage",
	"sessionStorage",
	"navigator",
	"performance",
	"globalThis",
	"fetch",
	"setTimeout",
	"setInterval",
	"clearTimeout",
	"clearInterval",
	"requestAnimationFrame",
	"cancelAnimationFrame",
	"queueMicrotask",
	"crypto",
	"location",
	"history",
	"addEventListener",
	"removeEventListener",
]);

interface BodyFacts {
	readonly world: ReadonlySet<string>;
	readonly defaultWorld: ReadonlySet<string>;
	readonly hooks: ReadonlySet<string>;
	readonly screenState: ReadonlySet<string>;
	readonly calls: ReadonlySet<string>;
	readonly outerWrites: ReadonlySet<string>;
	readonly jsx: boolean;
}

const scanBody = (found: Found, nested: ReadonlySet<AstNode>): BodyFacts => {
	const world = new Set<string>();
	const hooks = new Set<string>();
	const screenState = new Set<string>();
	const calls = new Set<string>();
	const outerWrites = new Set<string>();
	const locals = new Set(bindingNames(found.functionNode.params));
	/* parameters typed as a Node.js resource (`stdout: NodeJS.WriteStream`): reading them reads the live outside world */
	const resourceParameters = new Set<string>();
	if (Array.isArray(found.functionNode.params)) {
		for (const parameter of found.functionNode.params) {
			const name = isNode(parameter) ? nameOf(parameter) : undefined;
			let typed = false;
			walk(
				isNode(parameter) ? child(parameter, "typeAnnotation") : undefined,
				(current) => {
					if (nameOf(current) === "NodeJS") typed = true;
				},
			);
			if (name !== undefined && typed) resourceParameters.add(name);
		}
	}
	let jsx = false;
	const scanInto = (root: unknown, sink: Set<string>): void =>
		walk(
			root,
			(node) => {
				if (node.type === "VariableDeclarator")
					for (const name of bindingNames(child(node, "id"))) locals.add(name);
				if (node.type === "JSXElement" || node.type === "JSXFragment")
					jsx = true;
				if (node.type === "MemberExpression") {
					const objectName = nameOf(child(node, "object"));
					const property = nameOf(child(node, "property"));
					if (objectName !== undefined && resourceParameters.has(objectName))
						sink.add(`${objectName}(外の資源)`);
					if (objectName === "Math" && property === "random")
						sink.add("Math.random");
					if (objectName === "Date" && property === "now") sink.add("Date.now");
					if (
						objectName !== undefined &&
						(WORLD_GLOBALS.has(objectName) ||
							found.worldImports.has(objectName))
					)
						sink.add(objectName);
				}
				if (
					node.type === "NewExpression" &&
					nameOf(child(node, "callee")) === "Date" &&
					Array.isArray(node.arguments) &&
					node.arguments.length === 0
				)
					sink.add("new Date()");
				if (node.type === "CallExpression") {
					const callee = nameOf(child(node, "callee"));
					const argumentCount = Array.isArray(node.arguments)
						? node.arguments.length
						: 0;
					if (callee === undefined) return;
					if (/^use[A-Z]/.test(callee)) hooks.add(callee);
					/* a React state setter from an enclosing component or hook */ else if (
						/^set[A-Z]/.test(callee) &&
						!locals.has(callee)
					)
						screenState.add(callee);
					/* anything else a hook hands out (Ink's `exit`) reaches past the screen */ else if (
						found.hookBindings.has(callee) &&
						!locals.has(callee)
					)
						sink.add(`${callee}(フックから)`);
					else if (WORLD_GLOBALS.has(callee) || found.worldImports.has(callee))
						sink.add(callee);
					else if (callee === "createRng" && argumentCount === 0)
						sink.add("createRng()");
					else calls.add(callee);
				}
				if (
					node.type === "AssignmentExpression" ||
					node.type === "UpdateExpression"
				) {
					let target = child(
						node,
						node.type === "AssignmentExpression" ? "left" : "argument",
					);
					while (target?.type === "MemberExpression")
						target = child(target, "object");
					const root = nameOf(target);
					if (root !== undefined && !locals.has(root)) outerWrites.add(root);
				}
			},
			nested,
		);
	/* a parameter's default value reaches the world only when the argument is left out
	   (createRng's `seed = Date.now()`): recorded, but not spread to every caller */
	const defaultWorld = new Set<string>();
	scanInto(found.functionNode.params, defaultWorld);
	scanInto(child(found.functionNode, "body"), world);
	return { world, defaultWorld, hooks, screenState, calls, outerWrites, jsx };
};

/** Classifies every named function under `<repo>/src`, spreading effects to callers by name. */
export const collectFunctionInventory = (repo: string): FunctionEntry[] => {
	const found = collectSourceFiles(join(repo, "src")).flatMap((file) =>
		findFunctions(repo, file),
	);
	const nested = new Set(found.map((entry) => entry.functionNode));
	const facts = found.map((entry) => scanBody(entry, nested));
	const effectful = found.map(
		(_, index) =>
			(facts[index]?.world.size ?? 0) > 0 ||
			(facts[index]?.hooks.size ?? 0) > 0,
	);
	const indirect: Set<string>[] = found.map(() => new Set());
	let changed = true;
	while (changed) {
		changed = false;
		found.forEach((_entry, index) => {
			/* a method may be a caller; it is only never a callee, since calls are matched by bare name */
			if (effectful[index] || (indirect[index]?.size ?? 0) > 0) return;
			for (const callee of facts[index]?.calls ?? []) {
				const reaches = found.some(
					(other, otherIndex) =>
						other.name === callee &&
						other.scope !== "メソッド" &&
						otherIndex !== index &&
						(effectful[otherIndex] || (indirect[otherIndex]?.size ?? 0) > 0),
				);
				if (reaches) {
					indirect[index]?.add(callee);
					changed = true;
				}
			}
		});
	}
	return found.map((entry, index) => {
		const fact = facts[index];
		const via = indirect[index] ?? new Set<string>();
		const [verdict, evidence]: [Verdict, string] =
			fact === undefined
				? ["純粋", ""]
				: fact.world.size > 0
					? ["副作用", `外部: ${[...fact.world].join(", ")}`]
					: fact.defaultWorld.size > 0
						? [
								"副作用",
								`引数を省いたとき: ${[...fact.defaultWorld].join(", ")}`,
							]
						: fact.hooks.size > 0
							? ["フック", [...fact.hooks].join(", ")]
							: via.size > 0
								? ["副作用(間接)", `呼ぶ: ${[...via].join(", ")}`]
								: fact.screenState.size > 0
									? ["画面の状態", [...fact.screenState].join(", ")]
									: fact.outerWrites.size > 0
										? ["外側を書き換え", [...fact.outerWrites].join(", ")]
										: ["純粋", fact.jsx ? "JSXを返す" : ""];
		return {
			name: entry.name,
			file: entry.file,
			line: entry.line,
			scope: entry.scope,
			returnType: entry.returnType,
			verdict,
			evidence,
		};
	});
};
