import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import {
	findHeldKnownItem,
	findKnownKind,
	isKnownCursed,
	mayHaveCharges,
} from "./itemKnowledge.ts";

const arena = (): GameState => buildArenaGameState(9, 9, 1);

const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
const wand: HeldItem = { itemId: 2, kind: "slow-wand", charges: 0 };
const mace: HeldItem = {
	itemId: 3,
	kind: "weapon",
	weaponKind: "mace",
	hitBonus: 0,
	damageBonus: 0,
	cursed: true,
	equipped: false,
	quantity: 1,
};

describe("findKnownKind", () => {
	it("hides an unidentified potion's kind", () => {
		expect(findKnownKind(arena(), potion)).toBeUndefined();
		expect(findKnownKind(arena(), potion) === undefined).toBe(true);
	});

	it("names it once identified", () => {
		const state = { ...arena(), identifiedItemKinds: ["heal-potion" as const] };
		expect(findKnownKind(state, potion)).toBe("heal-potion");
	});

	it("always names a weapon", () => {
		expect(findKnownKind(arena(), mace)).toBe("weapon");
	});
});

describe("findHeldKnownItem", () => {
	it("finds only items known to be of the kind", () => {
		const state = { ...arena(), inventory: [potion] };
		expect(findHeldKnownItem(state, ["heal-potion"])).toBeUndefined();
		const known = { ...state, identifiedItemKinds: ["heal-potion" as const] };
		expect(findHeldKnownItem(known, ["heal-potion"])).toBe(potion);
	});
});

describe("isKnownCursed", () => {
	it("shows a curse only on worn equipment", () => {
		expect(isKnownCursed(mace)).toBe(false);
		expect(isKnownCursed({ ...mace, equipped: true })).toBe(true);
	});
});

describe("mayHaveCharges", () => {
	it("trusts an unknown wand until it fizzles", () => {
		expect(mayHaveCharges(arena(), wand, new Set())).toBe(true);
		expect(mayHaveCharges(arena(), wand, new Set([2]))).toBe(false);
	});

	it("believes known charges", () => {
		const state = { ...arena(), knownItemIds: [2] };
		expect(mayHaveCharges(state, wand, new Set())).toBe(false);
	});
});
