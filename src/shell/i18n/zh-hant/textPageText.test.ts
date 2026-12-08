import { describe, expect, it } from "vitest";
import { formatCatalogPageTitle, formatEntryCount } from "./textPageText.ts";

describe("text page words", () => {
	it("titles an encyclopedia page and counts a section", () => {
		expect(formatCatalogPageTitle("敵人")).toBe("圖鑑：敵人");
		expect(formatEntryCount(7)).toBe(" 7種");
	});
});
