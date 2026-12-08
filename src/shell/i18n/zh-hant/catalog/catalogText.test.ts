import { describe, expect, it } from "vitest";
import { CATALOG_TEXT } from "./catalogText.ts";

describe("CATALOG_TEXT", () => {
	it("words a spawn rate, a floor range and a stack", () => {
		expect(CATALOG_TEXT.formatSpawn({ type: "share", percent: 2.345 })).toBe(
			"物品的2.3%",
		);
		expect(CATALOG_TEXT.formatFloorRange(3, undefined)).toBe("3層以後");
		expect(CATALOG_TEXT.weapons.formatStack(8, 15)).toBe("8～15支");
		expect(CATALOG_TEXT.armor.formatTwinNote("環甲", 0)).toBe(
			"性能與環甲相同。帶回時的分數也相同",
		);
	});
});
