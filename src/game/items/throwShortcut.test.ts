import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../initialState.ts";
import { deriveNextTurnState } from "../nextTurnState.ts";
import type { GameState, HeldItem } from "../state.ts";
import {
	deriveThrowShortcutState,
	filterThrowableItems,
	findThrowShortcutItem,
} from "./throwShortcut.ts";

const darts = (equipped: boolean): HeldItem => ({
	itemId: 2,
	kind: "weapon",
	equipped,
	cursed: false,
	weaponKind: "dart",
	hitBonus: 0,
	damageBonus: 0,
	quantity: 9,
});
const potion: HeldItem = { itemId: 3, kind: "heal-potion" };

const holding = (inventory: readonly HeldItem[]): GameState => ({
	...buildArenaGameState(9, 3, 1),
	inventory,
});

describe("deriveThrowShortcutState", () => {
	it("registers a weapon that can be thrown, and clears it", () => {
		const registered = deriveThrowShortcutState(holding([darts(false)]), 2);
		expect(registered.throwShortcutItemId).toBe(2);
		expect(
			deriveThrowShortcutState(registered, undefined).throwShortcutItemId,
		).toBeUndefined();
	});

	it("leaves the state alone for what cannot be thrown or is not held", () => {
		const state = holding([darts(true), potion]);
		expect(deriveThrowShortcutState(state, 2)).toBe(state);
		expect(deriveThrowShortcutState(state, 3)).toBe(state);
		expect(deriveThrowShortcutState(state, 99)).toBe(state);
	});
});

describe("findThrowShortcutItem", () => {
	it("finds the registered weapon while it can be thrown", () => {
		expect(
			findThrowShortcutItem({
				inventory: [darts(false)],
				throwShortcutItemId: 2,
			}),
		).toEqual(darts(false));
	});

	it("finds nothing once it is wielded or gone", () => {
		expect(
			findThrowShortcutItem({
				inventory: [darts(true)],
				throwShortcutItemId: 2,
			}),
		).toBeUndefined();
		expect(
			findThrowShortcutItem({ inventory: [potion], throwShortcutItemId: 2 }),
		).toBeUndefined();
	});
});

describe("filterThrowableItems", () => {
	it("keeps the weapons not wielded", () => {
		const loose = { ...darts(false), itemId: 4 };
		expect(filterThrowableItems([darts(true), potion, loose])).toEqual([loose]);
	});
});

describe("the throw-shortcut actions", () => {
	it("register and clear without spending a turn", () => {
		const state = holding([darts(false)]);
		const registered = deriveNextTurnState(state, {
			type: "register-throw-shortcut",
			payload: { itemId: 2 },
		});
		expect(registered).toEqual({ ...state, throwShortcutItemId: 2 });
		expect(
			deriveNextTurnState(registered, { type: "clear-throw-shortcut" }),
		).toEqual(state);
	});
});
