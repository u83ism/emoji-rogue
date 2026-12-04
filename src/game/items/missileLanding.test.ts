import { describe, expect, it } from "vitest";
import { at } from "../../indexing.ts";
import { buildDungeonGameState } from "../initialState.ts";
import type { GameState } from "../state.ts";
import type { WeaponItem } from "./equipment/equipmentStats.ts";
import { deriveMissileLandingState } from "./missileLanding.ts";

const state = buildDungeonGameState(80, 24, 3);

const findWeapon = (game: GameState, weaponKind: string): WeaponItem => {
	const found = game.inventory.find(
		(held): held is WeaponItem =>
			held.kind === "weapon" && held.weaponKind === weaponKind,
	);
	if (found === undefined) {
		throw new Error(`unreachable: the starting pack holds a ${weaponKind}`);
	}
	return found;
};

const arrows = findWeapon(state, "arrow");
const mace = findWeapon(state, "mace");

/** A tile with rock all around it, where nothing can land. */
const solidRock = (game: GameState): { x: number; y: number } => {
	for (let x = 1; x < game.width - 1; x++) {
		for (let y = 1; y < game.height - 1; y++) {
			let allRock = true;
			for (let dx = -1; dx <= 1; dx++) {
				for (let dy = -1; dy <= 1; dy++) {
					allRock &&= game.terrain[x + dx]?.[y + dy] === 1;
				}
			}
			if (allRock) {
				return { x, y };
			}
		}
	}
	throw new Error("unreachable: a dungeon floor has solid rock");
};

describe("deriveMissileLandingState", () => {
	it("lands a missed missile on a free floor tile next to where it fell", () => {
		const landed = deriveMissileLandingState(
			state,
			mace,
			state.player,
			state.rng,
			undefined,
		);
		const item = landed.items.at(-1);
		expect(landed.items).toHaveLength(state.items.length + 1);
		expect(item).toMatchObject({ kind: "weapon" });
		if (item === undefined) {
			throw new Error("unreachable: checked above");
		}
		expect(Math.abs(item.x - state.player.x)).toBeLessThanOrEqual(1);
		expect(Math.abs(item.y - state.player.y)).toBeLessThanOrEqual(1);
		expect(item).not.toMatchObject(state.player);
		expect(landed.terrain[item.x]?.[item.y]).toBe(0);
		expect(landed.events.at(-1)?.type).toBe("missile-landed");
	});

	it("keeps the id of a single weapon, and gives one split off a stack a fresh id", () => {
		const single = deriveMissileLandingState(
			state,
			mace,
			state.player,
			state.rng,
			undefined,
		);
		expect(single.items.at(-1)).toMatchObject({
			identity: { itemId: mace.itemId, quantity: 1 },
		});
		expect(single.nextItemId).toBe(state.nextItemId);

		const split = deriveMissileLandingState(
			state,
			arrows,
			state.player,
			state.rng,
			undefined,
		);
		expect(split.items.at(-1)).toMatchObject({
			identity: { itemId: state.nextItemId, quantity: 1 },
		});
		expect(split.nextItemId).toBe(state.nextItemId + 1);
	});

	it("loses the missile when no tile around is free", () => {
		const lost = deriveMissileLandingState(
			state,
			arrows,
			solidRock(state),
			state.rng,
			undefined,
		);
		expect(lost.items).toEqual(state.items);
		expect(lost.nextItemId).toBe(state.nextItemId);
	});

	it("wakes the enemy it missed", () => {
		const target = { ...at(state.enemies, 0), awake: false, held: true };
		const missed = deriveMissileLandingState(
			{ ...state, enemies: [target] },
			mace,
			state.player,
			state.rng,
			target,
		);
		expect(missed.enemies[0]).toMatchObject({ awake: true, held: false });
		expect(missed.events.at(-1)?.type).toBe("missile-missed");
	});
});
