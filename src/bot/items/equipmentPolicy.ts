import { type ItemKind, isRingKind, type RingKind } from "../../game/events.ts";
import {
	ARMOR_STATS,
	WEAPON_STATS,
} from "../../game/items/equipment/equipmentKinds.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import { findKnownKind, isKnownCursed } from "../perception/itemKnowledge.ts";
import type { BotKnowledge } from "../perception/knowledge.ts";

type WeaponItem = Extract<HeldItem, { kind: "weapon" }>;
type ArmorItem = Extract<HeldItem, { kind: "armor" }>;
type RingItem = Extract<HeldItem, { kind: RingKind }>;

const isWeaponItem = (item: HeldItem): item is WeaponItem =>
	item.kind === "weapon";
const isArmorItem = (item: HeldItem): item is ArmorItem =>
	item.kind === "armor";
const isRingItem = (item: HeldItem): item is RingItem => isRingKind(item.kind);

/**
 * The rings worth wearing once known, best first: slow digestion first (the
 * food economy is the dominant killer — see docs/tasks/game-notes.md's
 * balance notes), then regeneration, then the rings that help a fight, then
 * the stealth utility ring. Any other ring (teleportation, aggravate
 * monster, adornment, searching, see invisible) only costs food, so the bot
 * takes it off once it shows what it is (identifyPolicy in itemUsePolicy.ts).
 */
export const RING_PREFERENCE_ORDER: readonly ItemKind[] = [
	"sustenance-ring",
	"regeneration-ring",
	"protection-ring",
	"maintain-armor-ring",
	"sustain-strength-ring",
	"add-strength-ring",
	"increase-damage-ring",
	"dexterity-ring",
	"stealth-ring",
];

/**
 * A weapon's average damage per hit when wielded, plus its own bonuses
 * only where the player can see them: wielded (the inventory shows them) or
 * identified (GameState.knownItemIds) — any other is taken at face value. A
 * launcher or missile scores its feeble wielded dice.
 */
const calculateWeaponScore = (state: GameState, weapon: WeaponItem): number => {
	const dice = WEAPON_STATS[weapon.weaponKind].damageDice;
	const known = weapon.equipped || state.knownItemIds.includes(weapon.itemId);
	return (
		(dice.count * (dice.sides + 1)) / 2 +
		(known ? weapon.damageBonus + weapon.hitBonus : 0)
	);
};

/** Higher is better: the negated armor class — the one it showed while worn if it has been, its kind's own otherwise. */
const calculateArmorScore = (
	knowledge: BotKnowledge,
	armor: ArmorItem,
): number =>
	-(
		knowledge.wornArmorClasses.get(armor.itemId) ??
		ARMOR_STATS[armor.armorKind].armorClass
	);

/**
 * The itemId of a weapon worth wielding this turn, if any: the best-scoring
 * unwielded one, when it beats what is wielded — unless what is wielded has
 * shown its curse (it cannot be let go, equipment.ts).
 */
export const pickWeaponToEquip = (
	state: GameState,
	disabledKinds: ReadonlySet<ItemKind>,
): number | undefined => {
	if (disabledKinds.has("weapon")) {
		return undefined;
	}
	const weapons = state.inventory.filter(isWeaponItem);
	const equipped = weapons.find((weapon) => weapon.equipped);
	if (equipped !== undefined && isKnownCursed(equipped)) {
		return undefined;
	}
	const score = (weapon: WeaponItem): number =>
		calculateWeaponScore(state, weapon);
	const best = weapons
		.filter((weapon) => !weapon.equipped)
		.sort((left, right) => score(right) - score(left))
		.at(0);
	if (best === undefined) {
		return undefined;
	}
	return equipped !== undefined && score(equipped) >= score(best)
		? undefined
		: best.itemId;
};

/**
 * Same idea for armor, ranked by calculateArmorScore — except that armor
 * cannot go on over armor (original Rogue's wear()), so a better one first
 * takes the worn one off: this returns the worn armor's itemId, and the next
 * turn's call the better one's.
 */
export const pickArmorToEquip = (
	state: GameState,
	knowledge: BotKnowledge,
	disabledKinds: ReadonlySet<ItemKind>,
): number | undefined => {
	if (disabledKinds.has("armor")) {
		return undefined;
	}
	const armors = state.inventory.filter(isArmorItem);
	const equipped = armors.find((armor) => armor.equipped);
	if (equipped !== undefined && isKnownCursed(equipped)) {
		return undefined;
	}
	const score = (armor: ArmorItem): number =>
		calculateArmorScore(knowledge, armor);
	const best = armors
		.filter((armor) => !armor.equipped)
		.sort((left, right) => score(right) - score(left))
		.at(0);
	if (best === undefined) {
		return undefined;
	}
	if (equipped !== undefined && score(equipped) >= score(best)) {
		return undefined;
	}
	return (equipped ?? best).itemId;
};

/**
 * The itemId of a known ring worth putting on this turn, if any: while a
 * hand is free, the best-ranked held-but-unworn ring by
 * RING_PREFERENCE_ORDER, never a second of a kind already worn.
 * Unidentified rings are tried on by itemUsePolicy.ts instead.
 */
export const pickRingToEquip = (
	state: GameState,
	disabledKinds: ReadonlySet<ItemKind>,
): number | undefined => {
	const rings = state.inventory.filter(isRingItem);
	const worn = rings.filter((ring) => ring.equipped);
	if (worn.length >= 2) {
		return undefined;
	}
	const rank = (ring: RingItem): number => {
		const kind = findKnownKind(state, ring);
		return kind === undefined ? -1 : RING_PREFERENCE_ORDER.indexOf(kind);
	};
	const candidates = rings
		.filter(
			(ring) =>
				!ring.equipped &&
				!disabledKinds.has(ring.kind) &&
				rank(ring) >= 0 &&
				!worn.some((other) => other.kind === ring.kind),
		)
		.sort((left, right) => rank(left) - rank(right));
	return candidates.at(0)?.itemId;
};
