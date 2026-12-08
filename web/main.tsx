import "@xterm/xterm/css/xterm.css";
import { render } from "ink";
import { WORDINGS } from "../src/shell/i18n/wording.ts";
import { App } from "../src/shell/screens/app.tsx";
import { createBrowserPlatform } from "./browserPlatform.ts";
import { createBrowserTerminal } from "./browserTerminal.ts";

// The browser entry point: the CLI's Ink app, unchanged, in a terminal in
// the page. Only the Platform (browserPlatform.ts) differs from src/main.tsx.

const container = document.getElementById("terminal");
if (container === null) {
	throw new Error("web/main.tsx: the page has no #terminal element");
}
const platform = createBrowserPlatform();
/* the page itself starts in the app's language too (its <meta> for link
 * previews stays Japanese with English beside it, for every visitor alike);
 * a language chosen later takes the page's lang
 * and fonts with it on the next load */
const startLanguage = platform.loadLanguage();
document.documentElement.lang = startLanguage;
document.title =
	WORDINGS[startLanguage].catalogText.CATALOG_TEXT.page.demoTitle;
const { stdout, stdin } = createBrowserTerminal(container, startLanguage);

render(<App platform={platform} />, {
	stdout,
	stdin,
	stderr: stdout,
	/* the browser's console stays the browser's */
	patchConsole: false,
	/* Ctrl+C copies in a browser; there is no process to stop */
	exitOnCtrlC: false,
});
