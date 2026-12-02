import { spawn, spawnSync } from "node:child_process";

// Runs a command and kills it, with every process under it, once it passes
// a deadline: `unrun scripts/run-with-deadline.ts <seconds> <command...>`.
// Wraps `vitest run` in `npm test` / `npm run check`. Vitest's per-test
// timeout cannot stop a synchronous infinite loop (the worker never yields),
// and a run killed from outside left its worker processes alive — so a hung
// test once held the session for 10 minutes and left six node.exe behind
// (2026-12-01, an endless room-placement retry in floor generation).

const [secondsArgument, ...command] = process.argv.slice(2);
const seconds = Number(secondsArgument);
if (!Number.isFinite(seconds) || seconds <= 0 || command.length === 0) {
	console.error(
		"usage: unrun scripts/run-with-deadline.ts <seconds> <command...>",
	);
	process.exit(2);
}

const isWindows = process.platform === "win32";
/*
 * On Windows, Vitest run from a cwd with a lower-case drive letter (`c:\...` —
 * the VS Code integrated shell's default, and what `cd /c/...` gives in Git
 * Bash) fails every test file with "Cannot read properties of undefined
 * (reading 'config')". Starting it from the same path with the letter
 * upper-cased avoids that (checked 2026-12-02: lower-case, the first file
 * failed; upper-cased, all 133 files passed). Run it through npx
 * (package.json's test script): a bare `vitest` goes through the
 * node_modules/.bin shim npm put on PATH with the lower-case letter, which
 * loads Vitest from the lower-case path again. This replaced a guard that
 * only stopped the run, whose advice had to be repeated in four documents.
 */
const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const child = spawn(command.join(" "), {
	cwd,
	shell: true,
	stdio: "inherit",
	/* its own process group, so the whole tree can be killed on POSIX */
	detached: !isWindows,
});

const killTree = (pid: number): void => {
	if (isWindows) {
		spawnSync("taskkill", ["/pid", String(pid), "/T", "/F"], {
			stdio: "ignore",
		});
	} else {
		process.kill(-pid, "SIGKILL");
	}
};

const timer = setTimeout(() => {
	console.error(
		`\nrun-with-deadline: \`${command.join(" ")}\` ran past ${seconds}s — killed it and everything it started.`,
	);
	console.error(
		"  The full test suite normally takes well under 30s; something is stuck (an endless loop?).",
	);
	console.error(
		"  Run the test files you changed alone to find it: npx vitest run <file>",
	);
	if (child.pid !== undefined) {
		killTree(child.pid);
	}
	process.exit(124);
}, seconds * 1000);

child.on("exit", (code) => {
	clearTimeout(timer);
	process.exit(code ?? 1);
});
