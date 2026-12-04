import { deriveStrengthChangeState } from "../../combat/strength.ts";
import {
	deriveStateWithEvents,
	type GameEvent,
	type RingKind,
} from "../../events.ts";
import type { GameState, HeldItem } from "../../state.ts";
import { replaceHeldItem } from "../inventory/inventory.ts";

type RingItem = Extract<HeldItem, { kind: RingKind }>;

/** One ring per hand — original Rogue's cur_ring[LEFT] and cur_ring[RIGHT]. */
const MAX_WORN_RINGS = 2;

const isWornRing = (item: HeldItem): item is RingItem =>
	"equipped" in item &&
	item.equipped &&
	item.kind !== "weapon" &&
	item.kind !== "armor";

/** The rings being worn, in pack order — the first stands for the left hand, whose effects original Rogue checks first. */
export const findWornRings = (
	inventory: readonly HeldItem[],
): readonly RingItem[] => inventory.filter(isWornRing);

/** Whether a ring of `kind` is worn on either hand (original Rogue's ISWEARING). */
export const hasEquippedRing = (
	inventory: readonly HeldItem[],
	kind: RingKind,
): boolean => findWornRings(inventory).some((ring) => ring.kind === kind);

/**
 * Taking off a worn ring — refused while it is cursed (same lock as
 * weapons/armor). An add strength ring takes its value back off strength
 * once it is off the hand (original Rogue's chg_str(-o_arm)).
 */
const deriveRingRemovalState = (
	state: GameState,
	item: RingItem,
): GameState => {
	if (item.cursed) {
		return deriveStateWithEvents(state, [
			{ type: "equip-blocked-cursed", payload: { kind: item.kind } },
		]);
	}
	const removed = {
		...state,
		inventory: replaceHeldItem(state.inventory, item.itemId, {
			...item,
			equipped: false,
		}),
	};
	const restored =
		item.kind === "add-strength-ring" && "bonus" in item
			? deriveStrengthChangeState(removed, -item.bonus)
			: removed;
	return deriveStateWithEvents(restored, [
		{ type: "item-unequipped", payload: { kind: item.kind } },
	]);
};

/**
 * Toggles a held ring on or off a hand, as original Rogue's ring_on()/
 * ring_off(): it goes on whichever hand is free — refused once both are
 * taken (rings-hands-full) — and comes off with the same curse lock as
 * weapons/armor. Putting one on reveals a curse, an add strength ring adds
 * its value to strength (chg_str), and a ring of aggravate monster wakes
 * every enemy on the floor at once. Every other ring's effect is a
 * continuous passive read elsewhere (hasEquippedRing, equipmentStats.ts).
 */
export const deriveToggleRingEquipState = (
	state: GameState,
	item: RingItem,
): GameState => {
	if (item.equipped) {
		return deriveRingRemovalState(state, item);
	}
	if (findWornRings(state.inventory).length >= MAX_WORN_RINGS) {
		return deriveStateWithEvents(state, [
			{ type: "ring-hands-full", payload: {} },
		]);
	}
	const worn = {
		...state,
		inventory: replaceHeldItem(state.inventory, item.itemId, {
			...item,
			equipped: true,
		}),
	};
	const strengthened =
		item.kind === "add-strength-ring" && "bonus" in item
			? deriveStrengthChangeState(worn, item.bonus)
			: worn;
	const events: GameEvent[] = [
		{ type: "ring-equipped", payload: { kind: item.kind } },
	];
	if (item.cursed) {
		events.push({ type: "curse-revealed", payload: { kind: item.kind } });
	}
	const next = deriveStateWithEvents(strengthened, events);
	return item.kind === "aggravate-monster-ring"
		? {
				...next,
				enemies: next.enemies.map((enemy) => ({ ...enemy, awake: true })),
			}
		: next;
};
