// Guard run at the start of `npm test` / `npm run check`. On Windows, Vitest
// run from a cwd with a lower-case drive letter (`c:\...` — the VS Code
// integrated shell's default, and what `cd /c/...` gives in Git Bash) fails
// every test file with `Cannot read properties of undefined (reading
// 'config')` before any test runs. That message points nowhere near the
// cause, and the note about it in docs/architecture.md and the skills went
// unread twice (2026-11-20, 2026-11-28 — the second time `npm ci` was run
// for nothing), so this stops the run with the actual fix instead.

const LOWER_CASE_DRIVE_PATTERN = /^[a-z]:/;

const cwd = process.cwd();
if (LOWER_CASE_DRIVE_PATTERN.test(cwd)) {
	const fixedCwd = `${cwd[0]?.toUpperCase()}${cwd.slice(1)}`;
	console.error(
		`check-drive-letter: the current directory starts with a lower-case drive letter (${cwd}).`,
	);
	console.error(
		"  Vitest fails every test file with \"reading 'config'\" from such a cwd.",
	);
	console.error(
		`  Re-run from the upper-case path: \`cd "${fixedCwd.replaceAll("\\", "/")}"\` in Git Bash, or PowerShell's \`Set-Location "${fixedCwd}"\`.`,
	);
	process.exit(1);
}
