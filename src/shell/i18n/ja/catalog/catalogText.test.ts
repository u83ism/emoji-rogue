import { describe, expect, it } from "vitest";
import { CATALOG_TEXT } from "./catalogText.ts";

describe("CATALOG_TEXT", () => {
	it("words a spawn rate and a floor range", () => {
		expect(CATALOG_TEXT.formatSpawn({ type: "share", percent: 2.345 })).toBe(
			"アイテム1個の2.3%",
		);
		expect(CATALOG_TEXT.formatFloorRange(3, undefined)).toBe("3階以降");
		expect(CATALOG_TEXT.formatFloorRange(3, 12)).toBe("3〜12階");
	});

	it("words a missile's throw, a stack and an armor's twin", () => {
		expect(CATALOG_TEXT.weapons.formatHurl("2d3", "弓", "1d1")).toBe(
			"2d3(弓を装備中のみ。なければ1d1)",
		);
		expect(CATALOG_TEXT.weapons.formatStack(8, 15)).toBe("8〜15本");
		expect(CATALOG_TEXT.armor.formatTwinNote("リングメイル", 5)).toBe(
			"性能はリングメイルと同じ。持ち帰り時のスコアが高い",
		);
	});
});
