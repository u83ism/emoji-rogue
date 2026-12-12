import { describe, expect, it } from "vitest";
import { buildCliPlatform } from "./cliPlatform.ts";

const LICENSE_URL = new URL("../../../license.txt", import.meta.url);

describe("buildCliPlatform", () => {
	it("takes the seed from the command line", () => {
		expect(buildCliPlatform(["--seed=42"], undefined, LICENSE_URL).seed).toBe(
			42,
		);
		expect(buildCliPlatform([], undefined, LICENSE_URL).seed).toBeUndefined();
	});

	it("picks the terminal profile from TERM_PROGRAM", () => {
		expect(
			buildCliPlatform([], "vscode", LICENSE_URL).terminalProfile,
		).not.toBe(buildCliPlatform([], undefined, LICENSE_URL).terminalProfile);
	});

	it("ends the process when the player leaves", () => {
		expect(buildCliPlatform([], undefined, LICENSE_URL).leaveTo).toBe("exit");
	});

	it("reads the license from the given file", () => {
		expect(
			buildCliPlatform([], undefined, LICENSE_URL).readLicenseText(),
		).toContain("Copyright");
	});
});
