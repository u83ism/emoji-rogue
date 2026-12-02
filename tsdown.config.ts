import { defineConfig } from "tsdown";

export default defineConfig({
	entry: ["src/main.tsx", "src/game/index.ts", "src/bot/index.ts"],
	format: ["esm"],
	target: "es2022",
	dts: true,
	sourcemap: true,
	clean: true,
});
