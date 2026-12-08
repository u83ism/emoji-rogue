import { describe, expect, it } from "vitest";
import type { RankingEntry } from "../../ranking/ranking.ts";
import {
	formatDeathPhrase,
	formatGold,
	formatQuitNotice,
	formatRunEnd,
	formatSalesTotal,
} from "./gameEndText.ts";

const ENTRY: RankingEntry = {
	score: 1234,
	playerName: "ゆうやみ",
	outcome: "killed",
	floor: 12,
	deathCause: "troll",
	endedAt: 1,
};

describe("formatDeathPhrase", () => {
	it("names the enemy, or words the other causes", () => {
		expect(formatDeathPhrase("troll")).toBe("トロルに倒された");
		expect(formatDeathPhrase("hunger")).toBe("飢え死にした");
		expect(formatDeathPhrase(undefined)).toBe("力尽きた");
	});
});

describe("formatRunEnd", () => {
	it("words each of the four ways a run ends", () => {
		expect(formatRunEnd(ENTRY)).toBe("B12Fでトロルに倒された");
		expect(formatRunEnd({ ...ENTRY, outcome: "killed-with-amulet" })).toBe(
			"魔除けを手に、B12Fでトロルに倒された",
		);
		expect(formatRunEnd({ ...ENTRY, outcome: "quit", floor: 3 })).toBe(
			"B3Fでやめた",
		);
		expect(formatRunEnd({ ...ENTRY, outcome: "won", floor: 26 })).toBe(
			"魔除けを手に生還した(最深B26F)",
		);
	});
});

describe("gold", () => {
	it("words a sum of gold, alone and as the sale list's total", () => {
		expect(formatGold(120)).toBe("120 ゴールド");
		expect(formatSalesTotal(120)).toBe("合計 120 ゴールド");
	});
});

describe("formatQuitNotice", () => {
	it("says who quit where, and the purse", () => {
		expect(formatQuitNotice({ ...ENTRY, outcome: "quit", floor: 3 })).toEqual([
			"ゆうやみは、B3Fで冒険をやめた",
			"所持金 1234 ゴールド",
		]);
	});
});
