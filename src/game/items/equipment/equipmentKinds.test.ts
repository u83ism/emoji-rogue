import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../../initialState.ts";
import {
	ARMOR_STATS,
	isStackableWeaponKind,
	RUST_ARMOR_CLASS_LIMIT,
	toItemEventPayload,
	WEAPON_STATS,
} from "./equipmentKinds.ts";

describe("isStackableWeaponKind", () => {
	it("stacks arrows but not a mace or a bow", () => {
		expect(isStackableWeaponKind("arrow")).toBe(true);
		expect(isStackableWeaponKind("mace")).toBe(false);
		expect(isStackableWeaponKind("short-bow")).toBe(false);
	});
});

describe("stat tables", () => {
	it("keeps every weapon's stack range ordered and every weight non-negative", () => {
		for (const stats of Object.values(WEAPON_STATS)) {
			expect(stats.stackMin).toBeLessThanOrEqual(stats.stackMax);
			expect(stats.spawnWeight).toBeGreaterThanOrEqual(0);
		}
	});

	it("keeps every armor class below the rust limit", () => {
		for (const stats of Object.values(ARMOR_STATS)) {
			expect(stats.armorClass).toBeLessThan(RUST_ARMOR_CLASS_LIMIT);
		}
	});
});

describe("toItemEventPayload", () => {
	it("names weapons and armor by which one they are, other items by kind alone", () => {
		const { inventory } = buildDungeonGameState(80, 24, 1);
		for (const held of inventory) {
			const payload = toItemEventPayload(held);
			expect(payload.kind).toBe(held.kind);
			if (held.kind === "weapon") {
				expect(payload.variant).toBe(held.weaponKind);
			} else if (held.kind === "armor") {
				expect(payload.variant).toBe(held.armorKind);
			} else {
				expect("variant" in payload).toBe(false);
			}
		}
	});
});
