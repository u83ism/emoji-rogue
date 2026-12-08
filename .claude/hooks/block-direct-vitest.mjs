// PreToolUse hook (.claude/settings.json): stops a command that starts
// Vitest directly and points to `npm test -- <path>` instead.
//
// The VS Code extension starts Claude Code in the project folder with a
// lower-case drive letter (`c:\...`), and the Bash tool returns there after
// a `cd` to the upper-case path — presumably counting it as outside the
// project (Claude Code issues report case-sensitive path comparisons on
// Windows).
// Vitest started from a lower-case drive letter fails every test file with
// "Cannot read properties of undefined (reading 'config')" (it loads itself
// twice under two spellings of one path; a `root` in vitest.config.ts does
// not help — tried 2026-12-09). `npm test` goes through
// scripts/run-with-deadline.ts, which upper-cases the letter, and takes
// files too: `npm test -- src/rng.test.ts`. Documented in
// docs/architecture.md and still run into (2026-12-09), so checked here.

import { readFileSync } from "node:fs";

/** Vitest started by hand: through npx/pnpm/yarn, its .bin shim, or as a command of its own. */
const DIRECT_VITEST =
	/(\bnpx\s+vitest\b|\bpnpm\s+(exec\s+)?vitest\b|\byarn\s+vitest\b|node_modules[/]\.bin[/]vitest|(^|[;&|(]\s*)vitest\b)/;

let command = "";
try {
	command = JSON.parse(readFileSync(0, "utf8"))?.tool_input?.command ?? "";
} catch {
	process.exit(0);
}
/**
 * The command without what is only text to it — heredoc bodies and quoted
 * strings — so writing "npx vitest" into a document is not taken for
 * running it (2026-12-09: the first version stopped an edit of
 * docs/architecture.md).
 */
const toRunnableText = (text) =>
	text
		.replace(/<<-?\s*['"]?(\w+)['"]?[^\n]*\n[\s\S]*?\n\s*\1\s*(\n|$)/g, "\n")
		.replace(/'[^']*'|"(?:\\.|[^"\\])*"|`[^`]*`/g, "''");

if (DIRECT_VITEST.test(toRunnableText(command))) {
	process.stderr.write(
		"Vitestを直接起動しないでください。カレントディレクトリのドライブ文字が小文字(c:)だと全テストが起動に失敗します。`npm test -- <テストファイルのパス>`で流してください(ドライブ文字はscripts/run-with-deadline.tsが大文字に直す)。\n",
	);
	process.exit(2);
}
process.exit(0);
