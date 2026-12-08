import { describe, expect, it } from "vitest";
import { findLanguage, parseLanguageArgument, toLanguage } from "./language.ts";

describe("toLanguage", () => {
	it("reads the language out of a POSIX locale or a language tag", () => {
		expect(toLanguage("ja_JP.UTF-8")).toBe("ja");
		expect(toLanguage("en-US")).toBe("en");
		expect(toLanguage("JA")).toBe("ja");
	});

	it("tells Simplified from Traditional Chinese by script or region", () => {
		expect(toLanguage("zh-CN")).toBe("zh-Hans");
		expect(toLanguage("zh_SG.UTF-8")).toBe("zh-Hans");
		expect(toLanguage("zh")).toBe("zh-Hans");
		expect(toLanguage("zh-TW")).toBe("zh-Hant");
		expect(toLanguage("zh_HK.UTF-8")).toBe("zh-Hant");
		expect(toLanguage("zh-Hant-HK")).toBe("zh-Hant");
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

describe("findLanguage", () => {
	it("takes the first preferred language the game has", () => {
		expect(findLanguage(["de-DE", "ja-JP", "en-US"])).toBe("ja");
		expect(findLanguage(["zh-TW", "en"])).toBe("zh-Hant");
		expect(findLanguage(["fr", "de"])).toBeUndefined();
		expect(findLanguage([])).toBeUndefined();
	});
});
