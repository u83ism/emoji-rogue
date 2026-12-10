#!/usr/bin/env node
import { render } from "ink";
import { buildCliPlatform } from "./shell/platform/cliPlatform.ts";
import { App } from "./shell/screens/app.tsx";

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
			/* LANG is usually unset on Windows: the OS's own locale then */
			process.env.LC_ALL ||
				process.env.LANG ||
				Intl.DateTimeFormat().resolvedOptions().locale,
		)}
	/>,
);
