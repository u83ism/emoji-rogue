import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "./appVersion.ts";

describe("APP_VERSION", () => {
	it("is package.json's version — bump both together on a release", () => {
		const packageJson: unknown = JSON.parse(
			readFileSync(new URL("../../../package.json", import.meta.url), "utf8"),
		);
		expect(packageJson).toMatchObject({ version: APP_VERSION });
	});
});
