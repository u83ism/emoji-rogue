import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { GameState } from "../game/state.ts";
import { deriveExploredState } from "../game/vision.ts";
import { encodePointKey } from "../pointkey.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
} from "./perception/knowledge.ts";
import {
	findSearchSpot,
	isFrontier,
	SEARCHES_PER_SPOT,
} from "./searchSpots.ts";

const observe = (state: GameState): BotKnowledge =>
	deriveNextBotKnowledge(state, buildInitialBotKnowledge(), undefined);

/** A 9x9 arena unlit and unexplored: the player at (4, 4) sees only the tiles around it. */
const darkArena = (): GameState => {
	const arena = buildArenaGameState(9, 9, 1);
	return deriveExploredState({
		...arena,
		rooms: [{ x1: 1, y1: 1, x2: 7, y2: 7, dark: true, maze: false }],
		explored: arena.explored.map((column) => column.map(() => false)),
	});
};

/** A 15x9 arena walled off at x = 8, the ground past the wall never seen. */
const walledOff = (): { state: GameState; knowledge: BotKnowledge } => {
	const wide = buildArenaGameState(15, 9, 1);
	const state = {
		...wide,
		player: { x: 4, y: 4 },
		terrain: wide.terrain.map((column, x) =>
			x >= 8 ? column.map(() => 1) : column,
		),
	};
	const observed = observe(state);
	return {
		state,
		knowledge: {
			...observed,
			seen: observed.seen.map((column, x) =>
				column.map((seen) => seen && x <= 8),
			),
		},
	};
};

describe("isFrontier", () => {
	it("is true for seen floor next to unseen ground", () => {
		const knowledge = observe(darkArena());
		expect(isFrontier(knowledge, 3, 3)).toBe(true);
		expect(isFrontier(knowledge, 4, 4)).toBe(false);
	});
});

describe("findSearchSpot", () => {
	it("picks a spot against the wall with unseen ground past it", () => {
		const { state, knowledge } = walledOff();
		expect(findSearchSpot(state.player, knowledge, new Set())?.x).toBe(7);
	});

	it("moves on once a spot has had its round", () => {
		const { state, knowledge } = walledOff();
		const first = findSearchSpot(state.player, knowledge, new Set());
		if (first === undefined) {
			throw new Error("unreachable: the first call found a spot");
		}
		const searched = {
			...knowledge,
			searchCounts: new Map([
				[encodePointKey(first.x, first.y), SEARCHES_PER_SPOT],
			]),
		};
		expect(findSearchSpot(state.player, searched, new Set())).not.toEqual(
			first,
		);
	});

	it("finds nothing worth searching on a fully seen floor", () => {
		const state = buildArenaGameState(9, 9, 1);
		expect(findSearchSpot(state.player, observe(state), new Set())).toBe(
			undefined,
		);
	});
});
