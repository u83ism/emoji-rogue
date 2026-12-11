import { describe, expect, it } from "vitest";
import { INVENTORY_CAPACITY } from "./balance.ts";
import {
	canThrowItem,
	filterScrollTargets,
	hasDirectionPrompt,
	listItemVerbs,
	toDirectedAction,
	toInventoryLetter,
	toItemVerbAction,
	toTargetedUseAction,
} from "./inventoryKeymap.ts";
import type { HeldItem } from "./state.ts";

const potion = (itemId: number): HeldItem => ({ itemId, kind: "heal-potion" });
const weapon = (itemId: number, equipped = false): HeldItem => ({
	itemId,
	kind: "weapon",
	equipped,
	cursed: false,
	weaponKind: "long-sword" as const,
	hitBonus: 1,
	damageBonus: 1,
	quantity: 1,
});

describe("toInventoryLetter", () => {
	it("assigns a, b, c, ... in order", () => {
		expect(toInventoryLetter(0)).toBe("a");
		expect(toInventoryLetter(1)).toBe("b");
		expect(toInventoryLetter(2)).toBe("c");
	});

	it("uses every letter a-z, i included, one per INVENTORY_CAPACITY slot", () => {
		expect(toInventoryLetter(7)).toBe("h");
		expect(toInventoryLetter(8)).toBe("i");
		expect(toInventoryLetter(9)).toBe("j");
		expect(toInventoryLetter(INVENTORY_CAPACITY - 1)).toBe("z");
	});
});

describe("filterScrollTargets", () => {
	it("offers an identify scroll every held potion, and nothing else", () => {
		const held: HeldItem[] = [
			potion(1),
			weapon(2),
			{ itemId: 3, kind: "blindness-potion" },
			{ itemId: 4, kind: "food-ration" },
		];
		expect(filterScrollTargets("identify-potion-scroll", held)).toEqual([
			potion(1),
			{ itemId: 3, kind: "blindness-potion" },
		]);
		expect(filterScrollTargets("identify-potion-scroll", [weapon(2)])).toEqual(
			[],
		);
	});

	it("returns undefined for a kind that takes no target — the enchant scrolls act on what is worn", () => {
		for (const kind of [
			"enchant-weapon-scroll",
			"enchant-armor-scroll",
			"protect-armor-scroll",
			"heal-potion",
			"weapon",
		] as const) {
			expect(filterScrollTargets(kind, [weapon(2)])).toBeUndefined();
		}
	});
});

describe("listItemVerbs", () => {
	it("offers use and drop for anything, throw only for an unwielded weapon", () => {
		expect(listItemVerbs(potion(1), ["heal-potion"], undefined)).toEqual([
			"use",
			"drop",
		]);
		expect(listItemVerbs(weapon(2), [], undefined)).toEqual([
			"use",
			"throw",
			"register-throw-shortcut",
			"drop",
		]);
		expect(listItemVerbs(weapon(2), [], 2)).toEqual([
			"use",
			"throw",
			"clear-throw-shortcut",
			"drop",
		]);
		expect(listItemVerbs(weapon(2, true), [], 2)).toEqual(["use", "drop"]);
		/* a kind still unknown can be given a nickname */
		expect(listItemVerbs(potion(1), [], undefined)).toEqual([
			"use",
			"drop",
			"name",
		]);
	});
});

describe("toItemVerbAction", () => {
	it("builds a targetless use-item action for the item's id", () => {
		expect(toItemVerbAction("use", potion(1))).toEqual({
			type: "use-item",
			payload: { itemId: 1 },
		});
	});

	it("builds a drop-item action for the item's id", () => {
		expect(toItemVerbAction("drop", potion(1))).toEqual({
			type: "drop-item",
			payload: { itemId: 1 },
		});
	});
});

describe("toTargetedUseAction", () => {
	it("builds a use-item action carrying both the source and target itemIds", () => {
		const scroll: HeldItem = { itemId: 10, kind: "identify-potion-scroll" };
		expect(toTargetedUseAction(scroll, potion(4))).toEqual({
			type: "use-item",
			payload: { itemId: 10, targetItemId: 4 },
		});
	});
});

describe("throwing from the verb prompt", () => {
	const dart: HeldItem = {
		itemId: 3,
		kind: "weapon",
		weaponKind: "dart",
		equipped: false,
		cursed: false,
		hitBonus: 0,
		damageBonus: 0,
		quantity: 9,
	};

	it("an unwielded weapon can be thrown, toward the direction asked next", () => {
		expect(canThrowItem(dart)).toBe(true);
		expect(toDirectedAction(dart, "west")).toEqual({
			type: "throw-item",
			payload: { itemId: 3, direction: "west" },
		});
	});

	it("the wielded weapon and anything that is not a weapon cannot be thrown", () => {
		expect(canThrowItem({ ...dart, equipped: true })).toBe(false);
		expect(canThrowItem(potion(1))).toBe(false);
	});
});

describe("hasDirectionPrompt", () => {
	it("asks a wand which way to zap, building a use-item with that direction", () => {
		const wand: HeldItem = { itemId: 4, kind: "slow-wand", charges: 3 };
		expect(hasDirectionPrompt(wand)).toBe(true);
		expect(hasDirectionPrompt(potion(1))).toBe(false);
		expect(toDirectedAction(wand, "northeast")).toEqual({
			type: "use-item",
			payload: { itemId: 4, direction: "northeast" },
		});
	});
});
