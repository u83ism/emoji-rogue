import { describe, expect, it } from "vitest";
import { ITEM_KIND_VALUES } from "../../game/events.ts";
import {
	formatSectionHead,
	ITEM_CATEGORY_ORDER,
	toItemCategory,
} from "./catalogText.ts";

describe("toItemCategory", () => {
	it("puts each item in its family, and every family in the order", () => {
		expect(toItemCategory("heal-potion")).toBe("potion");
		expect(toItemCategory("teleport-scroll")).toBe("scroll");
		expect(toItemCategory("slow-wand")).toBe("wand");
		expect(toItemCategory("stealth-ring")).toBe("ring");
		expect(toItemCategory("weapon")).toBe("equipment");
		expect(toItemCategory("fruit")).toBe("food");
		for (const kind of ITEM_KIND_VALUES) {
			expect(ITEM_CATEGORY_ORDER).toContain(toItemCategory(kind));
		}
	});
});

describe("formatSectionHead", () => {
	it("writes the heading, each paragraph, and the table header", () => {
		expect(
			formatSectionHead({
				heading: "## Traps",
				paragraphs: ["One.", "Two."],
				columns: ["Name", "Effect"],
			}),
		).toEqual([
			"## Traps",
			"",
			"One.",
			"",
			"Two.",
			"",
			"| Name | Effect |",
			"|---|---|",
		]);
	});
});
