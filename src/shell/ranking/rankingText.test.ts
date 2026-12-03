import { describe, expect, it } from "vitest";
import { calculateTextWidth } from "../screens/textPages/pagination.ts";
import type { RankingEntry } from "./ranking.ts";
import {
	formatDeathPhrase,
	formatRankingHeader,
	formatRankingLine,
	formatRunEnd,
} from "./rankingText.ts";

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

describe("formatRankingLine", () => {
	it("lines up the rank, score and name under the header, Japanese names too", () => {
		const line = formatRankingLine(ENTRY, 0);
		expect(line).toBe(" 1    1234  ゆうやみ          B12Fでトロルに倒された");
		const header = formatRankingHeader();
		expect(calculateTextWidth(line.slice(0, line.indexOf("B12F")))).toBe(
			calculateTextWidth(header.slice(0, header.indexOf("終わり方"))),
		);
	});
});
