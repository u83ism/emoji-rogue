import type { Rng } from "../../../rng.js";
import {
	ARMOR_CURSE_CHANCE_PERCENT,
	ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT,
	LIGHT_WAND_CHARGES_MAX,
	LIGHT_WAND_CHARGES_MIN,
	WAND_CHARGES_MAX,
	WAND_CHARGES_MIN,
	WEAPON_CURSE_CHANCE_PERCENT,
	WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT,
} from "../../balance.js";
import {
	ARMOR_KIND_VALUES,
	hasItemIdentity,
	type ItemKind,
	isRingKind,
	isWandKind,
	WEAPON_KIND_VALUES,
} from "../../events.js";
import type { HeldItem, Item, Position } from "../../state.js";
import { ARMOR_STATS, WEAPON_STATS } from "../equipment/equipmentKinds.js";
import {
	buildFloorRing,
	drawWeightedKind,
	rollFoundBonus,
} from "../identityRolls.js";
import { viewFloorItem } from "../itemShape.js";

/**
 * How a weapon/armor/ring's identity is rolled and how a floor Item becomes
 * a HeldItem — split out of items/inventory/pickups.ts (milestone 81 follow-up) once
 * that file grew past the 200-line structure-lint limit. Identity (which
 * weapon/armor it is, curse, bonus, itemId) is rolled once, at floor
 * generation — see buildFloorItem — never re-rolled afterward; picking one
 * up is just reading that already-decided data off the floor Item
 * (toHeldItem).
 */

/**
 * The floor Item a weapon/armor/ring spawn becomes: its identity rolled
 * here, at generation time, consuming `rng` directly — a live, mutating Rng
 * (see rng.ts), matching floor generation's existing idiom (unlike the
 * RngState-wrapping pattern items/equipment/equipment.ts and turnEnd/ use for rolls
 * that happen mid-run). A weapon or armor first draws which kind it is
 * (weighted, see items/equipment/equipmentKinds.ts) — a bundled weapon kind also how
 * many — then its found bonus — which for
 * a weapon moves the to-hit bonus only, as in original Rogue. A consumable
 * kind is returned as-is; it has no identity concept and never consumes
 * `rng` here (its itemId is assigned lazily, at pickup — see
 * items/inventory/pickups.ts). Rings are buildFloorRing's.
 */
export const buildFloorItem = (
	kind: ItemKind,
	itemId: number,
	position: Position,
	rng: Rng,
): Item => {
	if (kind === "scare-monster-scroll") {
		return { ...position, kind, pickedUp: false };
	}
	if (!hasItemIdentity(kind)) {
		return { ...position, kind };
	}
	if (isRingKind(kind)) {
		return buildFloorRing(kind, itemId, position, rng);
	}
	if (isWandKind(kind)) {
		return {
			...position,
			kind,
			identity: {
				itemId,
				charges:
					kind === "light-wand"
						? rng.getUniformInt(LIGHT_WAND_CHARGES_MIN, LIGHT_WAND_CHARGES_MAX)
						: rng.getUniformInt(WAND_CHARGES_MIN, WAND_CHARGES_MAX),
			},
		};
	}
	switch (kind) {
		case "weapon": {
			const weaponKind = drawWeightedKind(
				rng,
				WEAPON_KIND_VALUES,
				WEAPON_STATS,
			);
			const { stackMin, stackMax } = WEAPON_STATS[weaponKind];
			const quantity =
				stackMax > stackMin ? rng.getUniformInt(stackMin, stackMax) : stackMin;
			const found = rollFoundBonus(
				rng,
				WEAPON_CURSE_CHANCE_PERCENT,
				WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT,
			);
			return {
				...position,
				kind: "weapon",
				identity: {
					itemId,
					weaponKind,
					cursed: found.cursed,
					hitBonus: found.bonus,
					damageBonus: 0,
					quantity,
				},
			};
		}
		case "armor": {
			const armorKind = drawWeightedKind(rng, ARMOR_KIND_VALUES, ARMOR_STATS);
			const found = rollFoundBonus(
				rng,
				ARMOR_CURSE_CHANCE_PERCENT,
				ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT,
			);
			return {
				...position,
				kind: "armor",
				identity: {
					itemId,
					armorKind,
					cursed: found.cursed,
					defenseBonus: found.bonus,
					rustProtected: false,
				},
			};
		}
	}
};

/**
 * The HeldItem a picked-up floor Item becomes: for a weapon/armor/ring, its
 * already-rolled `identity` verbatim (plus `equipped: false` — meaningless
 * on the ground); for a consumable, which has no identity concept, a fresh
 * `freshItemId` (items/inventory/pickups.ts passes state.nextItemId, and only bumps
 * its own counter when this branch actually runs).
 */
export const toHeldItem = (item: Item, freshItemId: number): HeldItem => {
	const view = viewFloorItem(item);
	switch (view.shape) {
		case "weapon":
			return { kind: view.item.kind, equipped: false, ...view.item.identity };
		case "armor":
			return { kind: view.item.kind, equipped: false, ...view.item.identity };
		case "plain-ring":
			return { kind: view.item.kind, equipped: false, ...view.item.identity };
		case "valued-ring":
			return { kind: view.item.kind, equipped: false, ...view.item.identity };
		case "wand":
			return { kind: view.item.kind, ...view.item.identity };
		case "scare-monster-scroll":
			return { itemId: freshItemId, kind: view.item.kind };
		case "consumable":
			return { itemId: freshItemId, kind: view.item.kind };
	}
};
