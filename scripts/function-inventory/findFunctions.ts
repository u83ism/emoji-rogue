// Finds every named function in a source file: declarations, `const x = () => …`, and object methods.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parseSync } from "oxc-parser";
import {
	type AstNode,
	bindingNames,
	child,
	isNode,
	nameOf,
	walk,
} from "./ast.ts";

const FUNCTION_TYPES = new Set([
	"FunctionDeclaration",
	"FunctionExpression",
	"ArrowFunctionExpression",
]);

const WORLD_MODULES =
	/^(node:)?(fs|fs\/promises|os|child_process|process|readline|net|http|https)$/;

export const collectSourceFiles = (folder: string): string[] =>
	readdirSync(folder).flatMap((entry) => {
		const path = join(folder, entry);
		if (statSync(path).isDirectory()) {
			return collectSourceFiles(path);
		}
		return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [path] : [];
	});

export interface Found {
	readonly name: string;
	readonly file: string;
	readonly line: number;
	readonly scope: string;
	readonly returnType: string;
	readonly functionNode: AstNode;
	readonly worldImports: ReadonlySet<string>;
	/** Names the file takes out of a hook's return value (`const { exit } = useApp()`). */
	readonly hookBindings: ReadonlySet<string>;
}

export const findFunctions = (repo: string, file: string): Found[] => {
	const text = readFileSync(file, "utf8");
	const rel = relative(repo, file).split(sep).join("/");
	const program = parseSync(file, text).program;
	const lineAt = (offset: number): number =>
		text.slice(0, offset).split("\n").length;
	const worldImports = new Set<string>();
	const exported = new Set<string>();
	for (const statement of program.body) {
		if (
			statement.type === "ImportDeclaration" &&
			WORLD_MODULES.test(statement.source.value)
		) {
			for (const specifier of statement.specifiers)
				worldImports.add(specifier.local.name);
		}
		if (statement.type === "ExportNamedDeclaration" && statement.declaration) {
			walk(statement.declaration, (current) => {
				if (
					current.type === "VariableDeclarator" ||
					current.type === "FunctionDeclaration"
				) {
					const name = nameOf(child(current, "id"));
					if (name !== undefined) exported.add(name);
				}
			});
		}
	}
	const hookBindings = new Set<string>();
	walk(program.body, (current) => {
		const init = child(current, "init");
		const callee =
			init?.type === "CallExpression"
				? nameOf(child(init, "callee"))
				: undefined;
		if (
			current.type === "VariableDeclarator" &&
			callee !== undefined &&
			/^use[A-Z]/.test(callee)
		) {
			for (const name of bindingNames(child(current, "id")))
				hookBindings.add(name);
		}
	});
	const found: Found[] = [];
	/* `table`: the lookup table (`Record<Kind, …>`) whose entry `node` is, if any — its key is a kind's name, not a function name */
	const visit = (
		node: unknown,
		owner: string | undefined,
		table?: string,
	): void => {
		if (Array.isArray(node)) {
			for (const item of node) visit(item, owner);
			return;
		}
		if (!isNode(node)) return;
		const tableName = findTableName(node);
		if (tableName !== undefined) {
			for (const entry of tableEntries(child(node, "init")))
				visit(entry, owner, tableName);
			return;
		}
		const named = namedFunction(node);
		if (named !== undefined) {
			const returnAnnotation = child(named.functionNode, "returnType");
			found.push({
				name: named.name,
				file: rel,
				line: lineAt(node.start),
				scope:
					named.method && table !== undefined
						? `表の項目(${table})`
						: named.method
							? "メソッド"
							: owner !== undefined
								? `内側(${owner})`
								: exported.has(named.name)
									? "公開"
									: "ファイル内",
				returnType:
					returnAnnotation === undefined
						? ""
						: text
								.slice(returnAnnotation.start, Number(returnAnnotation.end))
								.replace(/^:\s*/, "")
								.replace(/\s+/g, " "),
				functionNode: named.functionNode,
				worldImports,
				hookBindings,
			});
			visit(named.functionNode.params, named.name);
			visit(named.functionNode.body, named.name);
			return;
		}
		for (const value of Object.values(node)) visit(value, owner);
	};
	visit(program.body, undefined);
	return found;
};

/** The declared name when `node` declares a lookup table typed `Record<…>` (annotated, or `satisfies`/`as`). */
const findTableName = (node: AstNode): string | undefined => {
	if (node.type !== "VariableDeclarator") return undefined;
	const id = child(node, "id");
	const init = child(node, "init");
	const annotations = [
		id === undefined ? undefined : child(id, "typeAnnotation"),
		init?.type === "TSSatisfiesExpression" || init?.type === "TSAsExpression"
			? child(init, "typeAnnotation")
			: undefined,
	];
	let isRecord = false;
	walk(annotations, (current) => {
		if (nameOf(current) === "Record") isRecord = true;
	});
	return isRecord && tableEntries(init).length > 0 ? nameOf(id) : undefined;
};

/** The properties of a table's object literal, looking through `satisfies` / `as`. */
const tableEntries = (init: AstNode | undefined): unknown[] => {
	const object =
		init?.type === "TSSatisfiesExpression" || init?.type === "TSAsExpression"
			? child(init, "expression")
			: init;
	return object?.type === "ObjectExpression" && Array.isArray(object.properties)
		? object.properties
		: [];
};

const namedFunction = (
	node: AstNode,
): { name: string; functionNode: AstNode; method: boolean } | undefined => {
	if (node.type === "FunctionDeclaration") {
		const name = nameOf(child(node, "id"));
		return name === undefined
			? undefined
			: { name, functionNode: node, method: false };
	}
	const isDeclarator = node.type === "VariableDeclarator";
	const isMember = node.type === "Property" || node.type === "MethodDefinition";
	if (!isDeclarator && !isMember) return undefined;
	const name = nameOf(child(node, isDeclarator ? "id" : "key"));
	const functionNode = child(node, isDeclarator ? "init" : "value");
	if (
		name === undefined ||
		functionNode === undefined ||
		!FUNCTION_TYPES.has(functionNode.type)
	)
		return undefined;
	return { name, functionNode, method: isMember };
};
