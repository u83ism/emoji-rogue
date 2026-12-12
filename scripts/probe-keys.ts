// Prints the raw bytes each keypress sends, to see what a terminal hands the
// game for a key (written 2026-12-11 to find why Shift and the number pad
// would not run: docs/tasks/game-notes.md's 端末から届くキー). Run:
//
//   npx unrun scripts/probe-keys.ts          the terminal's ordinary keys
//   npx unrun scripts/probe-keys.ts kitty    asks for the kitty keyboard
//                                            protocol first (key releases,
//                                            number pad keys of their own)
//
// Ctrl+C or q quits, in either mode — with the kitty protocol Ctrl+C comes
// as ESC[99;5u, not the byte 0x03 — and it quits by itself after 20
// seconds, putting the terminal back to its ordinary keys.

const TIME_LIMIT_MS = 20_000;

const isKitty = process.argv[2] === "kitty";

const leaveProbe = (): void => {
	if (isKitty) {
		process.stdout.write("\x1b[<u");
	}
	process.stdin.setRawMode(false);
	process.exit(0);
};

const formatBytes = (raw: string): string =>
	[...raw]
		.map((character) => {
			const code = character.charCodeAt(0);
			if (code === 0x1b) {
				return "ESC";
			}
			return code < 0x20 || code > 0x7e
				? `\\x${code.toString(16).padStart(2, "0")}`
				: character;
		})
		.join("");

/** Ctrl+C or q, as plain bytes or in the kitty protocol's ESC[<code>;<modifiers>u. */
const isQuitKey = (raw: string): boolean =>
	raw === "\x03" ||
	raw === "q" ||
	raw.startsWith("\x1b[99;5") ||
	raw.startsWith("\x1b[113u") ||
	raw.startsWith("\x1b[113;");

process.stdin.setRawMode(true);
process.stdin.resume();
if (isKitty) {
	/* 1 disambiguate + 2 report releases + 8 every key as an escape code */
	process.stdout.write("\x1b[>11u");
}
setTimeout(leaveProbe, TIME_LIMIT_MS);
process.stdout.write(
	`${isKitty ? "kitty protocol requested" : "plain mode"} - press keys; Ctrl+C or q quits (20s limit)\r\n`,
);
process.stdin.on("data", (data: Buffer) => {
	const raw = data.toString("latin1");
	process.stdout.write(`${formatBytes(raw)}\r\n`);
	if (isQuitKey(raw)) {
		leaveProbe();
	}
});
