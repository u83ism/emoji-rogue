import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../initialState.ts";
import type { GameState } from "../state.ts";
import { findMisplacedField } from "./crossFieldChecks.ts";

const state = buildDungeonGameState(40, 20, 42);

/** A wall tile of the generated floor (terrain 1). */
const findWall = (game: GameState): { x: number; y: number } => {
	for (let x = 0; x < game.width; x++) {
		for (let y = 0; y < game.height; y++) {
			if (game.terrain[x]?.[y] === 1) {
				return { x, y };
			}
		}
	}
	throw new Error("unreachable: a generated floor has walls");
};

describe("findMisplacedField", () => {
	it("finds nothing wrong with a generated state", () => {
		expect(findMisplacedField(state)).toBeUndefined();
	});

	it("names a grid whose size does not match width × height", () => {
		expect(
			findMisplacedField({ ...state, terrain: state.terrain.slice(1) }),
		).toBe("terrain");
	});

	it("names the player standing on a wall", () => {
		expect(findMisplacedField({ ...state, player: findWall(state) })).toBe(
			"player",
		);
	});

	it("names hp over its cap and strength over its cap", () => {
		expect(
			findMisplacedField({ ...state, playerHp: state.playerMaxHp + 1 }),
		).toBe("playerHp");
		expect(
			findMisplacedField({
				...state,
				playerStrength: state.playerMaxStrength + 1,
			}),
		).toBe("playerStrength");
	});

	it("names a deepest floor above the current floor", () => {
		expect(
			findMisplacedField({ ...state, deepestFloor: state.floor - 1 }),
		).toBe("deepestFloor");
	});

	it("names a hidden tile that is not wall", () => {
		expect(
			findMisplacedField({
				...state,
				hiddenTiles: [{ ...state.player, kind: "door" }],
			}),
		).toBe("hiddenTiles");
	});
});
