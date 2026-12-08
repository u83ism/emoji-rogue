import { describe, expect, it } from "vitest";
import { buildCatalogSections } from "../../catalog/catalogEntries.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { buildCatalogPages, findCatalogSectionStarts } from "./catalogPages.ts";
import {
	calculateTextWidth,
	PAGE_BODY_LINES,
	PAGE_WRAP_WIDTH,
} from "./pagination.ts";

const pages = buildCatalogPages(
	buildCatalogSections(JA_WORDING, JA_WORDING.catalogText.CATALOG_TEXT),
);

describe("buildCatalogPages", () => {
	it("fits every page inside the map-height box and every line inside the map width", () => {
		for (const page of pages) {
			expect(page.lines.length).toBeLessThanOrEqual(PAGE_BODY_LINES);
			for (const line of page.lines) {
				/* +2: one carried-over kinsoku character */
				expect(calculateTextWidth(line.text)).toBeLessThanOrEqual(
					PAGE_WRAP_WIDTH + 2,
				);
			}
		}
	});

	it("draws each entry's emoji as its heading", () => {
		const headings = pages.flatMap((page) =>
			page.lines.filter((line) => line.tone === "heading"),
		);
		expect(headings).toContainEqual({
			glyph: "🧟",
			text: "ゾンビ",
			tone: "heading",
		});
	});

	it("says a field every entry shares once at the section's top", () => {
		const trapLines = pages
			.filter((page) => page.sectionTitle === "罠")
			.flatMap((page) => page.lines.map((line) => line.text));
		const placementLines = trapLines.filter((text) => text.startsWith("出現 "));
		expect(placementLines).toHaveLength(1);
	});

	it("numbers pages within their section", () => {
		const enemyPages = pages.filter((page) => page.sectionTitle === "敵");
		expect(enemyPages.map((page) => page.sectionPage)).toEqual(
			enemyPages.map((_, index) => index),
		);
		expect(
			enemyPages.every((page) => page.sectionPageCount === enemyPages.length),
		).toBe(true);
	});
});

describe("findCatalogSectionStarts", () => {
	it("finds one start per section, beginning at page 0", () => {
		const starts = findCatalogSectionStarts(pages);
		expect(starts).toHaveLength(5);
		expect(starts[0]).toBe(0);
		expect(starts.every((start) => pages[start]?.sectionPage === 0)).toBe(true);
	});
});
