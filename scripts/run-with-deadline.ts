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
const child = spawn(command.join(" "), {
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
