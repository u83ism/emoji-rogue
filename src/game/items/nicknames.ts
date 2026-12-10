import {
	IDENTIFIABLE_ITEM_KINDS,
	type ItemKind,
	POTION_KIND_VALUES,
	RING_KIND_VALUES,
	SCROLL_KIND_VALUES,
	WAND_KIND_VALUES,
} from "../events.ts";
import type { GameState, HeldItem } from "../state.ts";

/**
 * The player's own name for a kind still unidentified — original Rogue's
 * oi_guess, set with `c` (command.c's call()): "たぶん回復" for a potion
 * whose look they have a hunch about. Typed by the player, so it is not
 * localized (as GameState.playerName).
 */
export interface ItemNickname {
	readonly kind: ItemKind;
	readonly nickname: string;
}

/**
 * Whether `item` can be given a nickname: a potion, scroll, ring or wand
 * (IDENTIFIABLE_ITEM_KINDS) whose kind is still unknown. Original Rogue's
 * call() refuses a known kind ("that has already been identified") and
 * food; a weapon's or armor's per-item label (o_label) is not here.
 */
export const canNicknameItem = (
	item: HeldItem,
	identifiedItemKinds: readonly ItemKind[],
): boolean =>
	IDENTIFIABLE_ITEM_KINDS.includes(item.kind) &&
	!identifiedItemKinds.includes(item.kind);

/** The nickname given to `kind`, if any. */
export const findItemNickname = (
	nicknames: readonly ItemNickname[],
	kind: ItemKind,
): string | undefined =>
	nicknames.find((entry) => entry.kind === kind)?.nickname;

/**
 * `nicknames` with `kind` called `nickname`: an existing entry renamed in
 * place, a new one added last (the discoveries list shows them in the order
 * they were named), or the entry removed for a blank `nickname`.
 */
const withNickname = (
	nicknames: readonly ItemNickname[],
	kind: ItemKind,
	nickname: string,
): readonly ItemNickname[] => {
	if (nickname === "") {
		return nicknames.filter((entry) => entry.kind !== kind);
	}
	return nicknames.some((entry) => entry.kind === kind)
		? nicknames.map((entry) =>
				entry.kind === kind ? { kind, nickname } : entry,
			)
		: [...nicknames, { kind, nickname }];
};

/**
 * The state after the player calls held item `itemId`'s kind `nickname`
 * (the `name-item` action). Spends no turn, as original Rogue's `c`
 * (after = false). The same state when nothing changes: the item is not
 * held, cannot be nicknamed (canNicknameItem), or already has that name.
 */
export const deriveItemNicknameState = (
	state: GameState,
	itemId: number,
	nickname: string,
): GameState => {
	const item = state.inventory.find((held) => held.itemId === itemId);
	if (item === undefined || !canNicknameItem(item, state.identifiedItemKinds)) {
		return state;
	}
	const trimmed = nickname.trim();
	if ((findItemNickname(state.itemNicknames, item.kind) ?? "") === trimmed) {
		return state;
	}
	return {
		...state,
		itemNicknames: withNickname(state.itemNicknames, item.kind, trimmed),
	};
};

/** The nickname to show for `kind`: none once the kind is identified — its real name says it all then. */
export const findShownNickname = (
	kind: ItemKind,
	identifiedItemKinds: readonly ItemKind[],
	nicknames: readonly ItemNickname[],
): string | undefined =>
	identifiedItemKinds.includes(kind)
		? undefined
		: findItemNickname(nicknames, kind);

/** The families original Rogue's `D` lists, in its order: potions, scrolls, rings, wands. */
export const DISCOVERY_FAMILIES = ["potion", "scroll", "ring", "wand"] as const;
export type DiscoveryFamily = (typeof DISCOVERY_FAMILIES)[number];

const FAMILY_KINDS: Readonly<Record<DiscoveryFamily, readonly ItemKind[]>> = {
	potion: POTION_KIND_VALUES,
	scroll: SCROLL_KIND_VALUES,
	ring: RING_KIND_VALUES,
	wand: WAND_KIND_VALUES,
};

/**
 * What the run has found out about `family` — original Rogue's `D`
 * (things.c's print_disc(), which lists each kind known or called): the
 * identified kinds in kind order, then the nicknamed ones in the order
 * they were named. The original shuffles its list with rnd() so a guess's
 * place does not give its kind away; keeping the guesses apart, in their
 * naming order, hides it as well without drawing on the run's rng.
 */
export const listDiscoveredKinds = (
	state: Pick<GameState, "identifiedItemKinds" | "itemNicknames">,
	family: DiscoveryFamily,
): readonly ItemKind[] => {
	const kinds = FAMILY_KINDS[family];
	return [
		...kinds.filter((kind) => state.identifiedItemKinds.includes(kind)),
		...state.itemNicknames
			.map((entry) => entry.kind)
			.filter(
				(kind) =>
					kinds.includes(kind) && !state.identifiedItemKinds.includes(kind),
			),
	];
};
