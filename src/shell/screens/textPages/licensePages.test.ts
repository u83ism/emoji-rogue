import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildLicensePages } from "./licensePages.ts";
import { PAGE_BODY_LINES } from "./pagination.ts";

const LICENSE_TEXT = readFileSync(
	new URL("../../../../license.txt", import.meta.url),
	"utf8",
);

describe("buildLicensePages", () => {
	it("keeps every non-blank line of license.txt, in order, on full-height pages", () => {
		const pages = buildLicensePages(LICENSE_TEXT);
		const shown = pages
			.flat()
			.map((line) => line.text)
			.filter((text) => text !== "");
		const expected = LICENSE_TEXT.split(/\r?\n/)
			.map((line) => line.replaceAll("\t", "    ").trimEnd())
			.filter((line) => line !== "");
		expect(shown).toEqual(expected);
		expect(pages.every((page) => page.length <= PAGE_BODY_LINES)).toBe(true);
	});

	it("separates paragraphs by one blank line, however many the text had", () => {
		const [page] = buildLicensePages("a\r\n\r\n\r\n  b\tc  \nd");
		expect(page?.map((line) => line.text)).toEqual(["a", "", "  b    c", "d"]);
	});
});
