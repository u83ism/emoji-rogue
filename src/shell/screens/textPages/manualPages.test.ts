import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../../i18n/wording.ts";
import { buildManualPages } from "./manualPages.ts";
import { calculateTextWidth, PAGE_BODY_LINES } from "./pagination.ts";

describe("buildManualPages", () => {
	const pages = buildManualPages(JA_WORDING);
	const text = pages.flat().map((line) => line.text);

	it("fits every page inside the map-height box", () => {
		for (const page of pages) {
			expect(page.length).toBeLessThanOrEqual(PAGE_BODY_LINES);
		}
	});

	it("lists the screen keys and the confirmed quit", () => {
		expect(text.some((line) => line.includes("?(この画面)"))).toBe(true);
		expect(text.some((line) => line.includes("/(敵・アイテム・罠)"))).toBe(
			true,
		);
		expect(text.some((line) => line.includes("Q(確認あり"))).toBe(true);
	});

	it("aligns the keys in one column", () => {
		/* the display column the keys start at: indent + label + padding */
		const keyColumns = text
			.map((line) => /^ {2}\S+ +/u.exec(line)?.[0])
			.filter((prefix) => prefix !== undefined)
			.map(calculateTextWidth);
		expect(keyColumns.length).toBeGreaterThan(10);
		expect(new Set(keyColumns).size).toBe(1);
	});
});
