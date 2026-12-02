import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

// Bundles the browser page (web/) into demo/, which Cloudflare Pages serves
// at /demo/ (the repository root is the site; `_redirects` sends / there).
// Ink is written for Node, so the few Node modules it touches are swapped
// for the browser stand-ins in web/shims/.

const toShimPath = (name: string): string =>
	fileURLToPath(new URL(`./shims/${name}.ts`, import.meta.url));

/**
 * The page ships rot.js- and Rogue 5.4-derived code, so their notices go with
 * it (BSD-3-Clause's binary-form clause): the repository's license.txt as
 * demo/license.txt, pointing at the bundled npm packages' licenses, which
 * Vite writes itself (build.license below).
 */
const emitLicense = (): Plugin => ({
	name: "emit-license",
	generateBundle() {
		const license = readFileSync(
			fileURLToPath(new URL("../license.txt", import.meta.url)),
			"utf8",
		);
		this.emitFile({
			type: "asset",
			fileName: "license.txt",
			source: `${license}

===========================================================================
The npm packages bundled into this page (React, Ink, xterm.js, ...) and
their licenses: third-party-licenses.md
`,
		});
	},
});

export default defineConfig({
	plugins: [emitLicense()],
	root: fileURLToPath(new URL(".", import.meta.url)),
	/* relative asset paths, so the page works under /demo/ */
	base: "./",
	resolve: {
		alias: [
			{ find: /^(node:)?process$/, replacement: toShimPath("process") },
			{ find: /^(node:)?events$/, replacement: toShimPath("events") },
			{ find: /^(node:)?stream$/, replacement: toShimPath("stream") },
			{ find: /^(node:)?fs$/, replacement: toShimPath("fs") },
			{ find: /^stack-utils$/, replacement: toShimPath("stack-utils") },
			{ find: /^signal-exit$/, replacement: toShimPath("no-teardown") },
			{ find: /^patch-console$/, replacement: toShimPath("no-teardown") },
			{ find: /^cli-cursor$/, replacement: toShimPath("cli-cursor") },
			{ find: /^terminal-size$/, replacement: toShimPath("terminal-size") },
			{ find: /^is-in-ci$/, replacement: toShimPath("is-in-ci") },
		],
	},
	define: { "process.env.NODE_ENV": JSON.stringify("production") },
	build: {
		outDir: fileURLToPath(new URL("../demo", import.meta.url)),
		emptyOutDir: true,
		target: "es2022",
		rolldownOptions: {
			input: {
				index: fileURLToPath(new URL("./index.html", import.meta.url)),
				catalog: fileURLToPath(new URL("./catalog.html", import.meta.url)),
			},
		},
		/* Ink, React, xterm.js and the game make one ~900 kB script; the page has nothing to split it by */
		chunkSizeWarningLimit: 1000,
		license: { fileName: "third-party-licenses.md" },
	},
});
