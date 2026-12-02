// Browser stand-in for node:process — only what Ink and its dependencies
// read. There is no process to exit and no environment to inspect.
const doNothing = (): void => {};
const silentStream = { write: (): boolean => true, isTTY: false };

const browserProcess = {
	env: {} as Record<string, string | undefined>,
	platform: "browser",
	argv: [] as string[],
	cwd: (): string => "/",
	on: doNothing,
	once: doNothing,
	off: doNothing,
	removeListener: doNothing,
	exit: doNothing,
	nextTick: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
		queueMicrotask(() => callback(...args)),
	stdout: silentStream,
	stderr: silentStream,
	stdin: { isTTY: false },
};

export const cwd = browserProcess.cwd;
export const env = browserProcess.env;
export default browserProcess;
