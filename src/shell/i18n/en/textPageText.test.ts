import { describe, expect, it } from "vitest";
import { formatCatalogPageTitle, formatEntryCount } from "./textPageText.ts";

describe("text page words", () => {
	it("titles an encyclopedia page and counts a section", () => {
		expect(formatCatalogPageTitle("Monsters")).toBe("Encyclopedia: Monsters");
		expect(formatEntryCount(7)).toBe(" 7 kinds");
	});
});
