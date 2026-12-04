import { describe, expect, it } from "vitest";
import {
	FOOD_AWFUL_CHANCE_PERCENT,
	FOOD_RATION_RESTORE_MAX,
	FOOD_RATION_RESTORE_MIN,
	PLAYER_MAX_FOOD,
} from "../balance.ts";
import { buildArenaGameState } from "../initialState.ts";
import { deriveNextTurnState } from "../nextTurnState.ts";
import type { GameState } from "../state.ts";
import { deriveUseFoodState } from "./food.ts";

const buildState = (playerFood: number): GameState => ({
	...buildArenaGameState(9, 3, 1),
	playerFood,
});

describe("deriveUseFoodState", () => {
	it("adds 1100-1499 food, as original Rogue's ration does, and logs only how it tasted", () => {
		const state = { ...buildState(100), hungerStage: "weak" as const };
		const next = deriveUseFoodState(state, "food-ration");
		const gained = next.playerFood - state.playerFood;
		expect(gained).toBeGreaterThanOrEqual(FOOD_RATION_RESTORE_MIN);
		expect(gained).toBeLessThanOrEqual(FOOD_RATION_RESTORE_MAX);
		expect(next.hungerStage).toBe("fed");
		expect(next.events[0]).toEqual({
			type: "player-ate",
			payload: { kind: "food-ration", awful: expect.any(Boolean) },
		});
		expect(next.rng).not.toEqual(state.rng);
	});

	it("never fills past PLAYER_MAX_FOOD — a full stomach still eats, and the rest is lost", () => {
		const state = buildState(PLAYER_MAX_FOOD - 10);
		const next = deriveUseFoodState(state, "food-ration");
		expect(next.playerFood).toBe(PLAYER_MAX_FOOD);
		expect(next.events[0]?.type).toBe("player-ate");
	});

	it("tastes awful about 29% of the time, and an awful one is worth 1 experience — original Rogue's eat()", () => {
		let awful = 0;
		let state = buildState(100);
		const trials = 2000;
		for (let i = 0; i < trials; i++) {
			const next = deriveUseFoodState(
				{ ...state, playerFood: 100, events: [] },
				"food-ration",
			);
			const ate = next.events[0];
			if (ate?.type !== "player-ate") {
				throw new Error("unreachable: eating logs player-ate first");
			}
			expect(next.playerExperience - state.playerExperience).toBe(
				ate.payload.awful ? 1 : 0,
			);
			awful += ate.payload.awful ? 1 : 0;
			state = { ...state, rng: next.rng };
		}
		expect(awful / trials).toBeGreaterThan(
			FOOD_AWFUL_CHANCE_PERCENT / 100 - 0.04,
		);
		expect(awful / trials).toBeLessThan(FOOD_AWFUL_CHANCE_PERCENT / 100 + 0.04);
	});

	it("the fruit fills the same, but never tastes awful and is worth no experience", () => {
		let state = buildState(100);
		for (let i = 0; i < 200; i++) {
			const next = deriveUseFoodState(
				{ ...state, playerFood: 100, events: [] },
				"fruit",
			);
			const gained = next.playerFood - 100;
			expect(gained).toBeGreaterThanOrEqual(FOOD_RATION_RESTORE_MIN);
			expect(gained).toBeLessThanOrEqual(FOOD_RATION_RESTORE_MAX);
			expect(next.playerExperience).toBe(state.playerExperience);
			expect(next.events).toEqual([
				{
					type: "player-ate",
					payload: { kind: "fruit", awful: false },
				},
			]);
			state = { ...state, rng: next.rng };
		}
	});

	it("brings a starving stomach back to zero first, then adds the ration", () => {
		const next = deriveUseFoodState(buildState(-400), "food-ration");
		expect(next.playerFood).toBeGreaterThanOrEqual(FOOD_RATION_RESTORE_MIN);
		expect(next.playerFood).toBeLessThanOrEqual(FOOD_RATION_RESTORE_MAX);
	});

	it("eating through deriveNextTurnState consumes the ration and spends the turn", () => {
		const state = {
			...buildState(100),
			inventory: [{ itemId: 1, kind: "food-ration" as const }],
		};
		const next = deriveNextTurnState(state, {
			type: "use-item",
			payload: { itemId: 1 },
		});
		expect(next.inventory).toEqual([]);
		/* the ration, minus the turn's own hunger tick */
		expect(next.playerFood).toBeGreaterThanOrEqual(
			100 + FOOD_RATION_RESTORE_MIN - 1,
		);
	});
});
