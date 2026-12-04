import "@xterm/xterm/css/xterm.css";
import { render } from "ink";
import { App } from "../src/shell/screens/app.tsx";
import { createBrowserPlatform } from "./browserPlatform.ts";
import { createBrowserTerminal } from "./browserTerminal.ts";

// The browser entry point: the CLI's Ink app, unchanged, in a terminal in
// the page. Only the Platform (browserPlatform.ts) differs from src/main.tsx.

const container = document.getElementById("terminal");
if (container === null) {
	throw new Error("web/main.tsx: the page has no #terminal element");
}
const { stdout, stdin } = createBrowserTerminal(container);

render(<App platform={createBrowserPlatform()} />, {
	stdout,
	stdin,
	stderr: stdout,
	/* the browser's console stays the browser's */
	patchConsole: false,
	/* Ctrl+C copies in a browser; there is no process to stop */
	exitOnCtrlC: false,
});
