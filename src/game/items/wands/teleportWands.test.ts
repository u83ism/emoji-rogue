import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../initialState.ts";
import { deriveNextTurnState } from "../../nextTurnState.ts";
import type { Enemy } from "../../state.ts";

const zombie = (x: number, y: number): Enemy => ({
	x,
	y,
	kind: "zombie",
	hp: 20,
	maxHp: 20,
	awake: false,
	speed: "normal",
	held: false,
	carried: [],
	mean: false,
	gazeUsed: false,
	confused: false,
	cancelled: false,
	invisible: false,
});

describe("the teleport to wand", () => {
	it("brings the monster its bolt meets next to the player, awake, and stays unknown", () => {
		/* a 9x3 arena, the player at (4,1), the zombie east at (7,1) */
		const state = {
			...buildArenaGameState(9, 3, 1),
			enemies: [zombie(7, 1)],
			inventory: [{ itemId: 1, kind: "teleport-to-wand" as const, charges: 5 }],
		};
		const next = deriveNextTurnState(state, {
			type: "use-item",
			payload: { itemId: 1, direction: "east" },
		});
		expect(next.events[0]).toEqual({
			type: "enemy-pulled",
			payload: { target: "zombie" },
		});
		/* pulled to (5,1), awake — and it bites in the same turn */
		expect(next.enemies[0]).toMatchObject({ x: 5, y: 1, awake: true });
		expect(next.identifiedItemKinds).toEqual([]);
	});
});

describe("the wand of invisibility", () => {
	it("turns the monster its bolt meets invisible, leaving it asleep and the wand unknown", () => {
		const state = {
			...buildArenaGameState(9, 3, 1),
			enemies: [zombie(7, 1)],
			inventory: [
				{ itemId: 1, kind: "invisibility-wand" as const, charges: 5 },
			],
		};
		const next = deriveNextTurnState(state, {
			type: "use-item",
			payload: { itemId: 1, direction: "east" },
		});
		expect(next.enemies[0]).toMatchObject({ invisible: true, awake: false });
		expect(next.inventory).toEqual([
			{ itemId: 1, kind: "invisibility-wand", charges: 4 },
		]);
		expect(next.identifiedItemKinds).toEqual([]);
	});
});

describe("the wand of cancellation", () => {
	it("strips the monster its bolt meets of its powers and its invisibility", () => {
		const phantom = {
			...zombie(7, 1),
			kind: "phantom" as const,
			invisible: true,
		};
		const state = {
			...buildArenaGameState(9, 3, 1),
			enemies: [phantom],
			inventory: [
				{ itemId: 1, kind: "cancellation-wand" as const, charges: 5 },
			],
		};
		const next = deriveNextTurnState(state, {
			type: "use-item",
			payload: { itemId: 1, direction: "east" },
		});
		expect(next.enemies[0]).toMatchObject({
			cancelled: true,
			invisible: false,
		});
		expect(next.identifiedItemKinds).toEqual([]);
	});
});
