import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import { buildInitialBotKnowledge } from "../perception/knowledge.ts";
import {
	pickArmorToEquip,
	pickRingToEquip,
	pickWeaponToEquip,
} from "./equipmentPolicy.ts";

const arena = (): GameState => buildArenaGameState(9, 9, 1);

const weapon = (
	itemId: number,
	weaponKind: "mace" | "long-sword" | "dagger",
	extra: Partial<Extract<HeldItem, { kind: "weapon" }>> = {},
): HeldItem => ({
	itemId,
	kind: "weapon",
	weaponKind,
	hitBonus: 0,
	damageBonus: 0,
	cursed: false,
	equipped: false,
	quantity: 1,
	...extra,
});

const armor = (
	itemId: number,
	armorKind: "ring-mail" | "plate-mail",
	extra: Partial<Extract<HeldItem, { kind: "armor" }>> = {},
): HeldItem => ({
	itemId,
	kind: "armor",
	armorKind,
	defenseBonus: 0,
	cursed: false,
	equipped: false,
	rustProtected: false,
	...extra,
});

describe("pickWeaponToEquip", () => {
	it("wields the weapon with the bigger dice", () => {
		const state = {
			...arena(),
			inventory: [
				weapon(1, "mace", { equipped: true }),
				weapon(2, "long-sword"),
			],
		};
		expect(pickWeaponToEquip(state, new Set())).toBe(2);
	});

	it("does not count a bonus it cannot know", () => {
		const state = {
			...arena(),
			inventory: [
				weapon(1, "long-sword", { equipped: true }),
				weapon(2, "dagger", { hitBonus: 9, damageBonus: 9 }),
			],
		};
		expect(pickWeaponToEquip(state, new Set())).toBeUndefined();
	});

	it("keeps a wielded weapon whose curse showed", () => {
		const state = {
			...arena(),
			inventory: [
				weapon(1, "dagger", { equipped: true, cursed: true }),
				weapon(2, "long-sword"),
			],
		};
		expect(pickWeaponToEquip(state, new Set())).toBeUndefined();
	});
});

describe("pickArmorToEquip", () => {
	it("takes off the worn armor first to put on a better kind", () => {
		const state = {
			...arena(),
			inventory: [
				armor(1, "ring-mail", { equipped: true }),
				armor(2, "plate-mail"),
			],
		};
		expect(pickArmorToEquip(state, buildInitialBotKnowledge(), new Set())).toBe(
			1,
		);
	});

	it("goes by the armor class an armor showed while worn", () => {
		const state = {
			...arena(),
			inventory: [
				armor(1, "ring-mail", { equipped: true }),
				armor(2, "plate-mail"),
			],
		};
		const knowledge = {
			...buildInitialBotKnowledge(),
			wornArmorClasses: new Map([[2, 9]]),
		};
		expect(pickArmorToEquip(state, knowledge, new Set())).toBeUndefined();
	});
});

describe("pickRingToEquip", () => {
	const ring: HeldItem = {
		itemId: 7,
		kind: "regeneration-ring",
		cursed: false,
		equipped: false,
	};

	it("leaves an unidentified ring to be tried out elsewhere", () => {
		const state = { ...arena(), inventory: [ring] };
		expect(pickRingToEquip(state, new Set())).toBeUndefined();
	});

	it("puts on a known ring worth wearing", () => {
		const state = {
			...arena(),
			inventory: [ring],
			identifiedItemKinds: ["regeneration-ring" as const],
		};
		expect(pickRingToEquip(state, new Set())).toBe(7);
	});
});
