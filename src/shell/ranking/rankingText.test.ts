import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../i18n/wording.ts";
import { calculateTextWidth } from "../screens/textPages/pagination.ts";
import type { RankingEntry } from "./ranking.ts";
import { formatRankingHeader, formatRankingLine } from "./rankingText.ts";

const ENTRY: RankingEntry = {
	score: 1234,
	playerName: "ゆうやみ",
	outcome: "killed",
	floor: 12,
	deathCause: "troll",
	endedAt: 1,
};

describe("formatRankingLine", () => {
	it("lines up the rank, score and name under the header, Japanese names too", () => {
		const line = formatRankingLine(ENTRY, 0, JA_WORDING, "standard");
		expect(line).toBe(
			"🥇    1234  ゆうやみ          🧌 B12Fでトロルに倒された",
		);
		const header = formatRankingHeader(JA_WORDING);
		expect(calculateTextWidth(line.slice(0, line.indexOf("🧌")))).toBe(
			calculateTextWidth(header.slice(0, header.indexOf("終わり方") - 3)),
		);
	});
});
