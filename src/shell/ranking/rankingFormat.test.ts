import { describe, expect, it } from "vitest";
import type { RankingEntry } from "./ranking.ts";
import { buildRankingContent, parseRankingContent } from "./rankingFormat.ts";

const ENTRY: RankingEntry = {
	score: 1234,
	playerName: "ゆうやみ",
	outcome: "killed",
	floor: 12,
	deathCause: "troll",
	endedAt: 1_764_700_000_000,
};

describe("buildRankingContent / parseRankingContent", () => {
	it("round-trips a ranking", () => {
		const quit: RankingEntry = {
			...ENTRY,
			outcome: "quit",
			deathCause: undefined,
		};
		expect(parseRankingContent(buildRankingContent([ENTRY, quit]))).toEqual({
			ok: true,
			value: [ENTRY, quit],
		});
	});

	it("rejects broken JSON, another version and a malformed entry", () => {
		expect(parseRankingContent("{").ok).toBe(false);
		expect(
			parseRankingContent(JSON.stringify({ formatVersion: 0, entries: [] })).ok,
		).toBe(false);
		expect(
			parseRankingContent(
				JSON.stringify({
					formatVersion: 1,
					entries: [{ ...ENTRY, outcome: "fled" }],
				}),
			).ok,
		).toBe(false);
	});
});
