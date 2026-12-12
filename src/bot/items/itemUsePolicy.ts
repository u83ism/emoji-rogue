import {
	type ItemKind,
	isRingKind,
	POTION_KINDS,
	SCROLL_KIND_VALUES,
} from "../../game/events.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import { shouldKeepBow } from "../combat/rangedPolicy.ts";
import {
	findHeldKnownItem,
	findKnownKind,
	isKnownCursed,
} from "../perception/itemKnowledge.ts";
import type { BotKnowledge } from "../perception/knowledge.ts";
import {
	pickArmorToEquip,
	pickRingToEquip,
	pickWeaponToEquip,
	RING_PREFERENCE_ORDER,
} from "./equipmentPolicy.ts";

/** What to send as the "use-item" action's payload this turn. */
export interface ItemUseDecision {
	readonly itemId: number;
	readonly targetItemId?: number;
}

/** Potions with nothing but upside, drunk as soon as known. */
const PERMANENT_UPSIDE_POTION_KINDS: readonly ItemKind[] = [
	"raise-level-potion",
	"gain-strength-potion",
];

const SCROLL_KINDS: readonly ItemKind[] = SCROLL_KIND_VALUES;

const isWorn = (state: GameState, isEligible: (item: HeldItem) => boolean) =>
	state.inventory.some(
		(item) => "equipped" in item && item.equipped && isEligible(item),
	);

/**
 * The known items worth using now, most urgent first: a mapping scroll, a
 * healing potion at half HP or worse, food once hungry, a remove curse
 * scroll with a curse showing, the enchant/protect scrolls once something
 * they work on is worn, restore strength once drained, the
 * permanent-upside potions, then the best weapon, armor and ring.
 */
const decideKnownItemUse = (
	state: GameState,
	knowledge: BotKnowledge,
	disabledKinds: ReadonlySet<ItemKind>,
): ItemUseDecision | undefined => {
	const held = (
		kinds: readonly ItemKind[],
		when = true,
	): ItemUseDecision | undefined => {
		const item = when
			? findHeldKnownItem(
					state,
					kinds.filter((kind) => !disabledKinds.has(kind)),
				)
			: undefined;
		return item === undefined ? undefined : { itemId: item.itemId };
	};
	const weapon = shouldKeepBow(state, knowledge)
		? undefined
		: pickWeaponToEquip(state, disabledKinds);
	const armor = pickArmorToEquip(state, knowledge, disabledKinds);
	const ring = pickRingToEquip(state, disabledKinds);
	return (
		held(["mapping-scroll"]) ??
		held(
			["extra-healing-potion", "heal-potion"],
			state.playerHp * 2 <= state.playerMaxHp,
		) ??
		held(["food-ration", "fruit"], state.hungerStage !== "fed") ??
		held(["remove-curse-scroll"], isWorn(state, isKnownCursed)) ??
		held(
			["enchant-weapon-scroll"],
			isWorn(state, (item) => item.kind === "weapon"),
		) ??
		held(
			["enchant-armor-scroll"],
			isWorn(state, (item) => item.kind === "armor"),
		) ??
		held(
			["protect-armor-scroll"],
			isWorn(state, (item) => item.kind === "armor" && !item.rustProtected),
		) ??
		held(
			["restore-strength-potion"],
			state.playerStrength < state.playerMaxStrength,
		) ??
		held(PERMANENT_UPSIDE_POTION_KINDS) ??
		(weapon === undefined ? undefined : { itemId: weapon }) ??
		(armor === undefined ? undefined : { itemId: armor }) ??
		(ring === undefined ? undefined : { itemId: ring })
	);
};

/** What an identify scroll read blind should be pointed at: an unidentified potion, else ring or wand, else anything. */
const pickIdentifyTarget = (state: GameState): number | undefined =>
	(
		state.inventory.find(
			(item) =>
				POTION_KINDS.includes(item.kind) &&
				findKnownKind(state, item) === undefined,
		) ??
		state.inventory.find(
			(item) =>
				!SCROLL_KINDS.includes(item.kind) &&
				findKnownKind(state, item) === undefined,
		) ??
		state.inventory.find((item) => item.kind === "weapon")
	)?.itemId;

/**
 * Trying an unidentified item to learn what it is — what a player does with
 * them in original Rogue — only with no monster known to be awake in sight
 * and HP at two thirds or more: a worn ring that turned out to be one not
 * worth its food comes off first (unless its curse shows), then an unknown
 * scroll is read (aimed, should it be an identify scroll, by
 * pickIdentifyTarget), an unknown ring put on into a free hand, and an
 * unknown potion drunk only when two or more of its look are held: a bad
 * one (blindness, hallucination — some 850 turns each) costs more than
 * knowing one potion is worth, so it is tried only when the knowledge pays
 * twice (over 400 seeds, drinking every unknown potion reached 6.46 floors
 * on average, never drinking one 6.71, drinking pairs 6.90).
 */
const decideIdentifyByUse = (
	state: GameState,
	knowledge: BotKnowledge,
): ItemUseDecision | undefined => {
	const safe =
		knowledge.enemies.every((enemy) => !enemy.awake) &&
		state.playerHp * 3 >= state.playerMaxHp * 2 &&
		state.blindTurnsRemaining === 0 &&
		state.confusedTurnsRemaining === 0 &&
		state.hallucinatingTurnsRemaining === 0;
	if (!safe) {
		return undefined;
	}
	const uselessRing = state.inventory.find((item) => {
		const kind = findKnownKind(state, item);
		return (
			kind !== undefined &&
			isRingKind(kind) &&
			"equipped" in item &&
			item.equipped &&
			!isKnownCursed(item) &&
			!RING_PREFERENCE_ORDER.includes(kind)
		);
	});
	if (uselessRing !== undefined) {
		return { itemId: uselessRing.itemId };
	}
	const unknown = (isCategory: (item: HeldItem) => boolean) =>
		state.inventory.find(
			(item) => isCategory(item) && findKnownKind(state, item) === undefined,
		);
	const scroll = unknown((item) => SCROLL_KINDS.includes(item.kind));
	if (scroll !== undefined) {
		const targetItemId = pickIdentifyTarget(state);
		return targetItemId === undefined
			? { itemId: scroll.itemId }
			: { itemId: scroll.itemId, targetItemId };
	}
	const handsUsed = state.inventory.filter(
		(item) => isRingKind(item.kind) && "equipped" in item && item.equipped,
	).length;
	const ring = unknown(
		(item) => isRingKind(item.kind) && "equipped" in item && !item.equipped,
	);
	if (ring !== undefined && handsUsed < 2) {
		return { itemId: ring.itemId };
	}
	const potion = unknown(
		(item) =>
			POTION_KINDS.includes(item.kind) &&
			state.inventory.filter((other) => other.kind === item.kind).length >= 2,
	);
	return potion === undefined ? undefined : { itemId: potion.itemId };
};

/**
 * Which held item (if any) the bot should use this turn — the known ones
 * first (decideKnownItemUse), then an unidentified one tried out
 * (decideIdentifyByUse). Undefined means move instead.
 *
 * `disabledKinds` is a balance-experiment knob: kinds listed are never used
 * or equipped even when held.
 */
export const decideItemToUse = (
	state: GameState,
	knowledge: BotKnowledge,
	disabledKinds: ReadonlySet<ItemKind> = new Set(),
): ItemUseDecision | undefined =>
	decideKnownItemUse(state, knowledge, disabledKinds) ??
	decideIdentifyByUse(state, knowledge);
