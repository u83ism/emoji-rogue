import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Bundles the browser page (web/) into demo/, which Cloudflare Pages serves
// at /demo/ (the repository root is the site; `_redirects` sends / there).
// Ink is written for Node, so the few Node modules it touches are swapped
// for the browser stand-ins in web/shims/.

const toShimPath = (name: string): string =>
	fileURLToPath(new URL(`./shims/${name}.ts`, import.meta.url));

export default defineConfig({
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
				"catalog-en": fileURLToPath(
					new URL("./catalog.en.html", import.meta.url),
				),
				"catalog-zh-hans": fileURLToPath(
					new URL("./catalog.zh-hans.html", import.meta.url),
				),
				"catalog-zh-hant": fileURLToPath(
					new URL("./catalog.zh-hant.html", import.meta.url),
				),
			},
		},
		/* Ink, React, xterm.js and the game make one ~900 kB script; the page has nothing to split it by */
		chunkSizeWarningLimit: 1000,
		/* the bundled npm packages' notices; the game's ライセンス screen points here */
		license: { fileName: "third-party-licenses.md" },
	},
});
