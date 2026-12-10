import { IDENTIFIABLE_ITEM_KINDS, type ItemKind } from "../events.ts";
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
