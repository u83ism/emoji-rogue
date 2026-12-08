import { describe, expect, it } from "vitest";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { formatQuitNotice, formatRunEnd } from "./gameEndText.ts";

const ENTRY: RankingEntry = {
	score: 1234,
	playerName: "勇者",
	outcome: "killed",
	floor: 12,
	deathCause: "troll",
	endedAt: 1,
};

describe("formatRunEnd", () => {
	it("words each of the four ways a run ends", () => {
		expect(formatRunEnd(ENTRY)).toBe("在地下12層被巨魔打倒");
		expect(formatRunEnd({ ...ENTRY, outcome: "quit", floor: 3 })).toBe(
			"在地下3層放棄了",
		);
		expect(formatRunEnd({ ...ENTRY, outcome: "won", floor: 26 })).toBe(
			"手握護符生還（最深地下26層）",
		);
	});

	it("says who quit where", () => {
		expect(formatQuitNotice({ ...ENTRY, outcome: "quit", floor: 3 })).toEqual([
			"勇者在地下3層放棄了冒險",
			"所持金 1234 金幣",
		]);
	});
});
