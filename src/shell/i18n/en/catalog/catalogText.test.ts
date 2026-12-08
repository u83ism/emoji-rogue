import { describe, expect, it } from "vitest";
import { CATALOG_TEXT } from "./catalogText.ts";

describe("CATALOG_TEXT", () => {
	it("words a spawn rate and a floor range", () => {
		expect(CATALOG_TEXT.formatSpawn({ type: "share", percent: 2.345 })).toBe(
			"2.3% of items",
		);
		expect(CATALOG_TEXT.formatFloorRange(3, undefined)).toBe(
			"level 3 and below",
		);
		expect(CATALOG_TEXT.formatFloorRange(3, 12)).toBe("levels 3-12");
	});

	it("words a missile's throw, a stack and an armor's twin", () => {
		expect(CATALOG_TEXT.weapons.formatHurl("2d3", "short bow", "1d1")).toBe(
			"2d3 (only with a short bow wielded; else 1d1)",
		);
		expect(CATALOG_TEXT.weapons.formatStack(8, 15)).toBe("8-15");
		expect(CATALOG_TEXT.armor.formatTwinNote("ring mail", -5)).toBe(
			"As good as ring mail; worth less when you bring it home",
		);
	});
});
