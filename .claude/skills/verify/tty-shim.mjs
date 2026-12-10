// Preload that lets an Ink app run without a terminal (Windows has no tmux):
// stdin and stdout claim to be a TTY, and the process exits WAIT ms after
// the first key arrives on stdin, so a frame mid-animation can be read from
// the captured output. See SKILL.md's Windows section for the command.
Object.defineProperty(process.stdin, "isTTY", { value: true });
process.stdin.setRawMode = () => process.stdin;
process.stdin.ref = () => process.stdin;
process.stdin.unref = () => process.stdin;
Object.defineProperty(process.stdout, "isTTY", { value: true });
Object.defineProperty(process.stdout, "columns", { value: 170 });
Object.defineProperty(process.stdout, "rows", { value: 30 });

/* a safety net, in case no key ever comes */
setTimeout(() => process.exit(1), 25_000).unref();

const read = process.stdin.read.bind(process.stdin);
let hasStarted = false;
process.stdin.read = (...args) => {
	const chunk = read(...args);
	if (chunk !== null && !hasStarted) {
		hasStarted = true;
		setTimeout(() => process.exit(0), Number(process.env.WAIT ?? 800));
	}
	return chunk;
};
