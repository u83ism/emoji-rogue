import {
	IDENTIFIABLE_ITEM_KINDS,
	type ItemKind,
	isWandKind,
} from "../game/events.ts";
import type { GameState, HeldItem } from "../game/state.ts";

/**
 * The kind the player knows `item` to be: food, weapons and armor always,
 * a potion, scroll, ring or wand only once its kind is identified (by use
 * or an identify scroll — GameState.identifiedItemKinds). Undefined while it
 * still hides behind its appearance.
 */
export const findKnownKind = (
	state: GameState,
	item: HeldItem,
): ItemKind | undefined =>
	IDENTIFIABLE_ITEM_KINDS.includes(item.kind) &&
	!state.identifiedItemKinds.includes(item.kind)
		? undefined
		: item.kind;

/** Whether `item` is still unidentified (findKnownKind). */
export const isUnidentified = (state: GameState, item: HeldItem): boolean =>
	findKnownKind(state, item) === undefined;

/** The first held item known to be one of `kinds`, in the order of `kinds`. */
export const findHeldKnownItem = (
	state: GameState,
	kinds: readonly ItemKind[],
	isUsable: (item: HeldItem) => boolean = () => true,
): HeldItem | undefined => {
	for (const kind of kinds) {
		const held = state.inventory.find(
			(item) => findKnownKind(state, item) === kind && isUsable(item),
		);
		if (held !== undefined) {
			return held;
		}
	}
	return undefined;
};

/**
 * Whether the player knows `item` is cursed: a curse shows the moment the
 * item is put on (pickups.ts's curse-revealed), so only a worn one can be.
 */
export const isKnownCursed = (item: HeldItem): boolean =>
	"equipped" in item && item.equipped && "cursed" in item && item.cursed;

/** Whether a wand might still have charges, as far as the player knows: not one that fizzled (`emptyWandIds`), nor one whose charges are known to be 0. */
export const mayHaveCharges = (
	state: GameState,
	item: HeldItem,
	emptyWandIds: ReadonlySet<number>,
): boolean =>
	!isWandKind(item.kind) ||
	(!emptyWandIds.has(item.itemId) &&
		!(
			state.knownItemIds.includes(item.itemId) &&
			"charges" in item &&
			item.charges === 0
		));
