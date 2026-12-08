import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../../i18n/wording.ts";
import { buildTextPages } from "./textPages.ts";

const pages = buildTextPages(
	"Copyright (c) 2026 someone\n\nPermission is granted.",
	JA_WORDING,
);

describe("buildTextPages", () => {
	it("builds at least one page for every text screen", () => {
		expect(pages.manual.length).toBeGreaterThan(0);
		expect(pages.catalog.length).toBeGreaterThan(0);
		expect(pages.license.length).toBeGreaterThan(0);
	});

	it("puts the given license text on the license pages", () => {
		expect(JSON.stringify(pages.license)).toContain("Permission is granted.");
	});

	it("starts one catalog section per summary, at ascending pages", () => {
		expect(pages.catalogSectionStarts).toHaveLength(
			pages.catalogSections.length,
		);
		const sorted = [...pages.catalogSectionStarts].sort(
			(pageA, pageB) => pageA - pageB,
		);
		expect(pages.catalogSectionStarts).toEqual(sorted);
		for (const section of pages.catalogSections) {
			expect(section.entryCount).toBeGreaterThan(0);
		}
	});
});
