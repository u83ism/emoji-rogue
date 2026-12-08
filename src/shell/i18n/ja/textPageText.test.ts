import { describe, expect, it } from "vitest";
import { formatCatalogPageTitle, formatEntryCount } from "./textPageText.ts";

describe("formatCatalogPageTitle", () => {
	it("puts the section after the 図鑑's own title", () => {
		expect(formatCatalogPageTitle("敵")).toBe("図鑑: 敵");
	});
});

describe("formatEntryCount", () => {
	it("pads the count to two columns so the counts line up", () => {
		expect(formatEntryCount(7)).toBe(" 7種");
		expect(formatEntryCount(26)).toBe("26種");
	});
});
