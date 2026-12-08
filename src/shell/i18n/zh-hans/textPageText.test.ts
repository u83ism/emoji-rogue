import { describe, expect, it } from "vitest";
import { formatCatalogPageTitle, formatEntryCount } from "./textPageText.ts";

describe("text page words", () => {
	it("titles an encyclopedia page and counts a section", () => {
		expect(formatCatalogPageTitle("敌人")).toBe("图鉴：敌人");
		expect(formatEntryCount(7)).toBe(" 7种");
	});
});
