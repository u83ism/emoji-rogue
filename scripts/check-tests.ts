// Colocated-test lint for .claude/rules/file-structure.md's "one test file per
// source file" (2026-12-04). That rule was text only, and source files split out
// of larger ones quietly went without tests (docs/review-2026-12-04-architecture.md,
// 2.③); only blocking checks were reliably acted on, so this one blocks.
//
// A source file under src/ needs a colocated `foo.test.ts(x)` if it contains any
// function (declaration, arrow or function expression). Files without one —
// types only, re-export barrels, plain data tables — are exempt by construction:
// there is nothing to call, and a table keyed by a union is checked by the
// compiler instead. Anything else is allowed only with a human-approved reason in
// its first lines: `test-exception: <reason>` (AI must never write one on its own).

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseSync } from "oxc-parser";

const PRAGMA = "test-exception:";
const PRAGMA_SEARCH_LINES = 5;
const FUNCTION_NODE_TYPES = new Set([
	"FunctionDeclaration",
	"FunctionExpression",
	"ArrowFunctionExpression",
]);

const isTestFile = (name: string): boolean => /\.test\.tsx?$/.test(name);

/** Every .ts/.tsx file under `folder`, depth-first. */
const collectSourceFiles = (folder: string): string[] =>
	readdirSync(folder).flatMap((entry) => {
		const path = join(folder, entry);
		if (statSync(path).isDirectory()) {
			return collectSourceFiles(path);
		}
		return /\.tsx?$/.test(entry) && !isTestFile(entry) ? [path] : [];
	});

/** Whether any node in the tree is a function. */
const containsFunction = (node: unknown): boolean => {
	if (Array.isArray(node)) {
		return node.some(containsFunction);
	}
	if (node === null || typeof node !== "object") {
		return false;
	}
	if ("type" in node && FUNCTION_NODE_TYPES.has(String(node.type))) {
		return true;
	}
	return Object.values(node).some(containsFunction);
};

const hasColocatedTest = (
	path: string,
	siblings: ReadonlySet<string>,
): boolean => {
	const base = path.replace(/\.tsx?$/, "");
	return siblings.has(`${base}.test.ts`) || siblings.has(`${base}.test.tsx`);
};

const allFiles = new Set(
	collectSourceFiles("src").concat(
		readdirSync("src", { recursive: true })
			.map((entry) => join("src", String(entry)))
			.filter((path) => isTestFile(path)),
	),
);

const errors: string[] = [];
let required = 0;
for (const path of allFiles) {
	if (isTestFile(path)) {
		continue;
	}
	const source = readFileSync(path, "utf8");
	if (!containsFunction(parseSync(path, source).program)) {
		continue; /* types, barrels and data tables: nothing to call */
	}
	required += 1;
	if (hasColocatedTest(path, allFiles)) {
		continue;
	}
	const justified = source
		.split("\n")
		.slice(0, PRAGMA_SEARCH_LINES)
		.some((line) => line.includes(PRAGMA));
	if (!justified) {
		errors.push(
			`${path.replaceAll("\\", "/")}: no colocated test — add one, or record a human-approved reason in the first ${PRAGMA_SEARCH_LINES} lines: /* ${PRAGMA} <reason> */`,
		);
	}
}

if (errors.length > 0) {
	console.error(`check-tests: ${errors.length} source file(s) without a test:`);
	for (const error of errors) {
		console.error(`  ${error}`);
	}
	process.exit(1);
}
console.log(`check-tests: OK (${required} files with functions, all tested)`);
