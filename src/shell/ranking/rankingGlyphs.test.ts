import { describe, expect, it } from "vitest";
import type { RankingEntry } from "./ranking.ts";
import { formatRankMark, toRunEndGlyph } from "./rankingGlyphs.ts";

const ENTRY: RankingEntry = {
	score: 1234,
	playerName: "ゆうやみ",
	outcome: "killed",
	floor: 12,
	deathCause: "troll",
	endedAt: 1,
};

describe("formatRankMark", () => {
	it("gives the top three a medal and the rest their number", () => {
		expect([0, 1, 2, 3, 9].map(formatRankMark)).toEqual([
			"🥇",
			"🥈",
			"🥉",
			"4",
			"10",
		]);
	});
});

describe("toRunEndGlyph", () => {
	it("draws the enemy that ended the run as on the map", () => {
		expect(toRunEndGlyph(ENTRY)).toBe("🧌");
		expect(toRunEndGlyph({ ...ENTRY, outcome: "killed-with-amulet" })).toBe(
			"🧌",
		);
	});

	it("marks the other deaths and the two ways out", () => {
		expect(toRunEndGlyph({ ...ENTRY, deathCause: "hunger" })).toBe("🦴");
		expect(toRunEndGlyph({ ...ENTRY, deathCause: "trap" })).toBe("🪤");
		expect(toRunEndGlyph({ ...ENTRY, deathCause: undefined })).toBe("💀");
		expect(toRunEndGlyph({ ...ENTRY, outcome: "quit" })).toBe("🏃");
		expect(toRunEndGlyph({ ...ENTRY, outcome: "won" })).toBe("🏆");
	});
});
