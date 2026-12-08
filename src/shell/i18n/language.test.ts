import { describe, expect, it } from "vitest";
import { parseLanguageArgument, toLanguage } from "./language.ts";

describe("toLanguage", () => {
	it("reads the language out of a POSIX locale or a language tag", () => {
		expect(toLanguage("ja_JP.UTF-8")).toBe("ja");
		expect(toLanguage("en-US")).toBe("en");
		expect(toLanguage("JA")).toBe("ja");
	});

	it("is undefined for a locale that names none of the game's languages", () => {
		expect(toLanguage("C.UTF-8")).toBeUndefined();
		expect(toLanguage("de_DE")).toBeUndefined();
		expect(toLanguage(undefined)).toBeUndefined();
	});
});

describe("parseLanguageArgument", () => {
	it("takes the first --lang= that names a language", () => {
		expect(parseLanguageArgument(["--seed=3", "--lang=en"])).toBe("en");
		expect(parseLanguageArgument(["--lang=xx", "--lang=ja"])).toBe("ja");
		expect(parseLanguageArgument(["--seed=3"])).toBeUndefined();
	});
});
