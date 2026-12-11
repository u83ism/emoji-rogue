import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { GameState } from "../game/state.ts";
import { deriveExploredState } from "../game/vision.ts";
import { encodePointKey } from "../pointkey.ts";
import {
	chooseGoal,
	FULLY_EXPLORED_FLOORS,
	isFrontier,
	isGoalStillValid,
	SEARCHES_PER_SPOT,
} from "./goals.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
} from "./knowledge.ts";

/** A 9x9 arena, one lit room: the player at (4, 4) sees all of it. */
const litArena = (): GameState => ({
	...buildArenaGameState(9, 9, 1),
	stairs: { x: 7, y: 7 },
});

/** The arena unlit and unexplored: the player sees only the tiles around it. */
const darkArena = (): GameState => {
	const arena = litArena();
	return deriveExploredState({
		...arena,
		rooms: [{ x1: 1, y1: 1, x2: 7, y2: 7, dark: true, maze: false }],
		explored: arena.explored.map((column) => column.map(() => false)),
	});
};

const observe = (state: GameState): BotKnowledge =>
	deriveNextBotKnowledge(state, buildInitialBotKnowledge(), undefined);

describe("chooseGoal", () => {
	it("heads for the nearest loot it has seen", () => {
		const state = {
			...litArena(),
			goldPiles: [{ x: 6, y: 4, amount: 5 }],
		};
		expect(chooseGoal(state, observe(state), new Set())).toEqual({
			kind: "loot",
			x: 6,
			y: 4,
		});
	});

	it("explores the edge of what it has seen before the stairs", () => {
		const state = darkArena();
		expect(chooseGoal(state, observe(state), new Set())?.kind).toBe("explore");
	});

	it("below the fully explored floors, takes the stairs as soon as they are found", () => {
		const state = { ...darkArena(), floor: FULLY_EXPLORED_FLOORS + 1 };
		const knowledge = { ...observe(state), stairs: { x: 5, y: 5 } };
		expect(chooseGoal(state, knowledge, new Set())?.kind).toBe("stairs");
	});

	it("takes the stairs once the floor is seen out", () => {
		const state = litArena();
		expect(chooseGoal(state, observe(state), new Set())).toEqual({
			kind: "stairs",
			x: 7,
			y: 7,
		});
	});

	it("looks for a spot to search when the stairs have not been found", () => {
		/* a wider arena walled off at x = 8, with the ground past the wall never seen */
		const wide = buildArenaGameState(15, 9, 1);
		const state = {
			...wide,
			player: { x: 4, y: 4 },
			terrain: wide.terrain.map((column, x) =>
				x >= 8 ? column.map(() => 1) : column,
			),
		};
		const observed = observe(state);
		const knowledge = {
			...observed,
			stairs: undefined,
			seen: observed.seen.map((column, x) =>
				column.map((seen) => seen && x <= 8),
			),
		};
		expect(chooseGoal(state, knowledge, new Set())?.kind).toBe("search");
	});

	it("does not head for stairs it cannot walk to", () => {
		/* the stairs were seen, but a wall now stands between them and the player */
		const arena = litArena();
		const state = {
			...arena,
			terrain: arena.terrain.map((column, x) =>
				x === 6 ? column.map(() => 1) : column,
			),
		};
		expect(chooseGoal(state, observe(state), new Set())?.kind).not.toBe(
			"stairs",
		);
	});

	it("skips blacklisted loot", () => {
		const state = {
			...litArena(),
			goldPiles: [{ x: 6, y: 4, amount: 5 }],
		};
		expect(
			chooseGoal(state, observe(state), new Set([encodePointKey(6, 4)]))?.kind,
		).toBe("stairs");
	});
});

describe("isFrontier", () => {
	it("is true for seen floor next to unseen ground", () => {
		const knowledge = observe(darkArena());
		expect(isFrontier(knowledge, 3, 3)).toBe(true);
		expect(isFrontier(knowledge, 4, 4)).toBe(false);
	});
});

describe("isGoalStillValid", () => {
	it("drops loot no longer remembered", () => {
		const state = litArena();
		expect(
			isGoalStillValid(state, observe(state), { kind: "loot", x: 6, y: 4 }),
		).toBe(false);
	});

	it("drops a search spot once this round's searches are spent", () => {
		const state = litArena();
		const knowledge = {
			...observe(state),
			searchCounts: new Map([[encodePointKey(4, 4), SEARCHES_PER_SPOT]]),
		};
		expect(
			isGoalStillValid(state, knowledge, { kind: "search", x: 4, y: 4 }),
		).toBe(false);
	});

	it("always keeps the stairs", () => {
		const state = litArena();
		expect(
			isGoalStillValid(state, observe(state), { kind: "stairs", x: 7, y: 7 }),
		).toBe(true);
	});
});
