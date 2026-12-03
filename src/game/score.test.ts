import { describe, expect, it } from "vitest";
import { buildArenaGameState, buildDungeonGameState } from "./initialState.js";
import { AMULET_WORTH, calculateScore, listItemSales } from "./score.js";
import type { GameState } from "./state.js";

const buildState = (overrides: Partial<GameState>): GameState => ({
	...buildArenaGameState(5, 5, 1),
	goldCollected: 1234,
	inventory: [],
	...overrides,
});

describe("calculateScore", () => {
	it("is the gold collected alone while playing or after quitting — no depth or level bonus", () => {
		for (const status of ["playing", "exited", "suspended"] as const) {
			expect(
				calculateScore(
					buildState({
						status,
						floor: 20,
						playerLevel: 9,
					}),
				),
			).toBe(1234);
		}
	});

	it("takes original Rogue's 10% death tax (rounded down) off a dead run's gold", () => {
		expect(calculateScore(buildState({ status: "dead" }))).toBe(1234 - 123);
		expect(
			calculateScore(buildState({ status: "dead", goldCollected: 9 })),
		).toBe(9);
	});

	it("adds the whole pack's worth and the amulet's 1000 to a won run's gold", () => {
		const state = buildState({
			status: "won",
			hasAmulet: true,
			identifiedItemKinds: ["teleport-scroll"],
			inventory: [
				{ itemId: 1, kind: "food-ration" },
				{ itemId: 2, kind: "teleport-scroll" },
			],
		});
		expect(calculateScore(state)).toBe(1234 + 1000 + 2 + 165);
	});
});

describe("listItemSales", () => {
	it("prices the pack in order, and a win's score is the purse, the amulet and these", () => {
		const state: GameState = {
			...buildDungeonGameState(80, 24, 7),
			status: "won",
			hasAmulet: true,
			goldCollected: 50,
		};
		const sales = listItemSales(state);
		expect(sales.map((sale) => sale.item)).toEqual(state.inventory);
		expect(calculateScore(state)).toBe(
			50 + AMULET_WORTH + sales.reduce((total, sale) => total + sale.worth, 0),
		);
	});
});
