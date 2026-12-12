import { canThrowItem } from "../inventoryKeymap.ts";
import type { GameState, HeldItem } from "../state.ts";

// The `t` key's throw shortcut (2026-12-12, the developer's own addition —
// original Rogue has no quiver): the player registers one held weapon, and
// `t` on the map goes straight to asking which way to throw it. A shortcut
// for the shell only: throwing itself is the ordinary throw-item action.

/**
 * The state with the throw shortcut set to held weapon `itemId`, or cleared
 * with undefined (the `register-throw-shortcut` / `clear-throw-shortcut`
 * actions). Spends no turn. The same state when `itemId` is not a weapon
 * that can be thrown (canThrowItem) or is already registered.
 */
export const deriveThrowShortcutState = (
	state: GameState,
	itemId: number | undefined,
): GameState => {
	if (itemId === state.throwShortcutItemId) {
		return state;
	}
	if (itemId === undefined) {
		return { ...state, throwShortcutItemId: undefined };
	}
	const item = state.inventory.find((held) => held.itemId === itemId);
	return item === undefined || !canThrowItem(item)
		? state
		: { ...state, throwShortcutItemId: itemId };
};

/** The weapon `t` throws: the registered one, while it is held and can be thrown (not wielded, not thrown away to the last). */
export const findThrowShortcutItem = (
	state: Pick<GameState, "inventory" | "throwShortcutItemId">,
): HeldItem | undefined => {
	const item = state.inventory.find(
		(held) => held.itemId === state.throwShortcutItemId,
	);
	return item !== undefined && canThrowItem(item) ? item : undefined;
};

/** The held items `t` offers when nothing usable is registered: every weapon that can be thrown. */
export const filterThrowableItems = (
	inventory: readonly HeldItem[],
): readonly HeldItem[] => inventory.filter(canThrowItem);
