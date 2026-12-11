import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { GameState } from "../game/state.ts";
import {
	buildInitialBotMemory,
	deriveNextBotMemory,
	isCyclingInPlace,
} from "./memory.ts";

const baseState = (): GameState => buildArenaGameState(9, 9, 1);

describe("buildInitialBotMemory", () => {
	it("starts on floor 1 with no goal, blacklist, history or stagnation", () => {
		expect(buildInitialBotMemory()).toMatchObject({
			floor: 1,
			goal: undefined,
			blacklistedGoals: new Set(),
			recentPositionKeys: [],
			lastProgressSignature: "",
			stagnantTurns: 0,
			lastAction: undefined,
		});
	});
});

describe("deriveNextBotMemory", () => {
	it("appends where a step led and resets the stagnation counter on the first turn", () => {
		const state = { ...baseState(), player: { x: 4, y: 4 } };
		const memory = deriveNextBotMemory(state, {
			...buildInitialBotMemory(),
			lastAction: { type: "move", payload: { direction: "north" } },
		});
		expect(memory.recentPositionKeys).toEqual(["4,4"]);
		expect(memory.stagnantTurns).toBe(0);
	});

	it("does not count standing still as a visit", () => {
		const state = { ...baseState(), player: { x: 4, y: 4 } };
		const memory = deriveNextBotMemory(state, {
			...buildInitialBotMemory(),
			lastAction: { type: "search" },
		});
		expect(memory.recentPositionKeys).toEqual([]);
	});

	it("does not count a swing that left the player in place as a visit", () => {
		const state = { ...baseState(), player: { x: 4, y: 4 } };
		const memory = deriveNextBotMemory(state, {
			...buildInitialBotMemory(),
			recentPositionKeys: ["4,4"],
			lastAction: { type: "move", payload: { direction: "north" } },
		});
		expect(memory.recentPositionKeys).toEqual(["4,4"]);
	});

	it("does not count turns spent blind toward giving up", () => {
		const state = { ...baseState(), blindTurnsRemaining: 5 };
		const first = deriveNextBotMemory(state, buildInitialBotMemory());
		expect(deriveNextBotMemory(state, first).stagnantTurns).toBe(0);
	});

	it("forgets the blacklist once more of the map comes into sight", () => {
		const state = { ...baseState(), player: { x: 4, y: 4 } };
		const memory = deriveNextBotMemory(state, {
			...buildInitialBotMemory(),
			blacklistedGoals: new Set(["2,2"]),
		});
		expect(memory.blacklistedGoals.size).toBe(0);
	});

	it("sees the floor around the player", () => {
		const state = { ...baseState(), player: { x: 4, y: 4 } };
		const memory = deriveNextBotMemory(state, buildInitialBotMemory());
		expect(memory.knowledge.knownTerrain[4]?.[3]).toBe(0);
	});

	it("increments stagnantTurns when nothing measurable has changed", () => {
		const state = { ...baseState(), player: { x: 4, y: 4 } };
		const first = deriveNextBotMemory(state, buildInitialBotMemory());
		const second = deriveNextBotMemory(state, first);
		const third = deriveNextBotMemory(state, second);
		expect(second.stagnantTurns).toBe(1);
		expect(third.stagnantTurns).toBe(2);
	});

	it("resets stagnantTurns once gold collected changes", () => {
		const state = { ...baseState(), player: { x: 4, y: 4 } };
		const first = deriveNextBotMemory(state, buildInitialBotMemory());
		const second = deriveNextBotMemory(state, first);
		const richerState = { ...state, goldCollected: 5 };
		const third = deriveNextBotMemory(richerState, second);
		expect(second.stagnantTurns).toBe(1);
		expect(third.stagnantTurns).toBe(0);
	});

	it("clears the goal, blacklist and position history on a floor change", () => {
		const previousMemory = {
			...buildInitialBotMemory(),
			floor: 1,
			goal: { kind: "stairs" as const, x: 1, y: 1 },
			blacklistedGoals: new Set(["2,2"]),
			recentPositionKeys: ["1,1", "1,2"],
		};
		const state = { ...baseState(), floor: 2, player: { x: 5, y: 5 } };
		const memory = deriveNextBotMemory(state, previousMemory);
		expect(memory.floor).toBe(2);
		expect(memory.goal).toBeUndefined();
		expect(memory.blacklistedGoals.size).toBe(0);
		expect(memory.recentPositionKeys).toEqual(["5,5"]);
	});
});

describe("isCyclingInPlace", () => {
	it("is false with too little history", () => {
		const memory = { ...buildInitialBotMemory(), recentPositionKeys: ["1,1"] };
		expect(isCyclingInPlace(memory)).toBe(false);
	});

	it("is true once the current tile has been revisited enough times", () => {
		const memory = {
			...buildInitialBotMemory(),
			recentPositionKeys: [
				"1,1",
				"2,1",
				"1,1",
				"2,1",
				"1,1",
				"2,1",
				"1,1",
				"2,1",
				"1,1",
				"2,1",
				"1,1",
			],
		};
		expect(isCyclingInPlace(memory)).toBe(true);
	});

	it("is false when the revisits stay under the threshold", () => {
		const memory = {
			...buildInitialBotMemory(),
			recentPositionKeys: ["1,1", "2,1", "3,1", "1,1", "4,1"],
		};
		expect(isCyclingInPlace(memory)).toBe(false);
	});
});
