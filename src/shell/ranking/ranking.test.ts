import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState } from "../../game/state.ts";
import {
	buildRankingEntry,
	insertRankingEntry,
	RANKING_SIZE,
	type RankingEntry,
} from "./ranking.ts";

const buildState = (overrides: Partial<GameState>): GameState => ({
	...buildArenaGameState(9, 3, 1),
	playerName: "ゆうやみ",
	goldCollected: 100,
	...overrides,
});

const buildEntry = (score: number, endedAt = score): RankingEntry => ({
	score,
	playerName: "ゆうやみ",
	outcome: "quit",
	floor: 1,
	deathCause: undefined,
	endedAt,
});

describe("buildRankingEntry", () => {
	it("records a death with its cause and floor, less the death tax", () => {
		const state = buildState({
			status: "dead",
			floor: 12,
			events: [{ type: "player-died", payload: { by: "troll" } }],
		});
		expect(buildRankingEntry(state, 5)).toEqual({
			score: 90,
			playerName: "ゆうやみ",
			outcome: "killed",
			floor: 12,
			deathCause: "troll",
			endedAt: 5,
		});
	});

	it("tells a death with the amulet apart", () => {
		const state = buildState({ status: "dead", hasAmulet: true });
		expect(buildRankingEntry(state, 5)?.outcome).toBe("killed-with-amulet");
	});

	it("records a quit with the purse as it is, and a win at the deepest floor", () => {
		expect(
			buildRankingEntry(buildState({ status: "exited", floor: 3 }), 5),
		).toMatchObject({ score: 100, outcome: "quit", floor: 3 });
		expect(
			buildRankingEntry(
				buildState({ status: "won", floor: 1, deepestFloor: 26 }),
				5,
			),
		).toMatchObject({ outcome: "won", floor: 26, deathCause: undefined });
	});

	it("records nothing while the run is going or only suspended", () => {
		expect(buildRankingEntry(buildState({ status: "playing" }), 5)).toBe(
			undefined,
		);
		expect(buildRankingEntry(buildState({ status: "suspended" }), 5)).toBe(
			undefined,
		);
	});
});

describe("insertRankingEntry", () => {
	it("puts the entry below every equal or higher score", () => {
		const ranking = [buildEntry(300), buildEntry(200, 1), buildEntry(100)];
		const insertion = insertRankingEntry(ranking, buildEntry(200, 2));
		expect(insertion.rank).toBe(2);
		expect(insertion.ranking.map((entry) => entry.endedAt)).toEqual([
			300, 1, 2, 100,
		]);
	});

	it("keeps only the top ten, and a score that misses them does not rank", () => {
		const full = Array.from({ length: RANKING_SIZE }, (_, index) =>
			buildEntry(1000 - index),
		);
		const missed = insertRankingEntry(full, buildEntry(5));
		expect(missed).toEqual({ ranking: full, rank: undefined });
		const ranked = insertRankingEntry(full, buildEntry(2000));
		expect(ranked.rank).toBe(0);
		expect(ranked.ranking).toHaveLength(RANKING_SIZE);
		expect(ranked.ranking.at(-1)?.score).toBe(992);
	});

	it("never ranks a score of 0", () => {
		expect(insertRankingEntry([], buildEntry(0)).rank).toBeUndefined();
	});
});
