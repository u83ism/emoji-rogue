import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadLanguage, saveLanguage } from "./languageFile.ts";

const tempFile = (): string =>
	join(mkdtempSync(join(tmpdir(), "emoji-rogue-language-")), "language.txt");

describe("the language file", () => {
	it("reads back the language saved", () => {
		const file = tempFile();
		saveLanguage("zh-Hant", file);
		expect(loadLanguage(file)).toBe("zh-Hant");
	});

	it("is undefined with no file, or one that names no language", () => {
		const file = tempFile();
		expect(loadLanguage(file)).toBeUndefined();
		writeFileSync(file, "klingon", "utf8");
		expect(loadLanguage(file)).toBeUndefined();
	});
});
