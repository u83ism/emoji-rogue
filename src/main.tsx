import { render } from "ink";
import { App } from "./shell/screens/app.tsx";
import { buildCliPlatform } from "./shell/screens/cliPlatform.ts";

// The CLI entry point: the terminal app (shell/screens/app.tsx) on the CLI's
// Platform (shell/screens/cliPlatform.ts). The browser (web/) runs the same
// app with a different Platform.

render(
	<App
		platform={buildCliPlatform(
			process.argv.slice(2),
			process.env.TERM_PROGRAM,
			/* src/main.tsx and dist/main.mjs both sit one folder below license.txt */
			new URL("../license.txt", import.meta.url),
		)}
	/>,
);
