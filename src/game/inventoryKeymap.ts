import { type ItemKind, isWandKind } from "./events.ts";
import { canNicknameItem } from "./items/nicknames.ts";
import {
	IDENTIFY_SCROLL_TARGETS,
	isIdentifyScrollKind,
} from "./items/scrolls/identifyScrolls.ts";
import type { Action, Direction, HeldItem } from "./state.ts";

/**
 * Pack letters, in slot order: all of a-z, one per INVENTORY_CAPACITY slot
 * — original Rogue's MAXPACK = 26 pairing. The inventory overlay picks rows
 * with a cursor since 2026-12-06 (shell/inventory/inventorySteps.ts); the letters
 * live on in the victory screen's sale list, as in original Rogue's
 * total_winner().
 */
const INVENTORY_LETTERS = "abcdefghijklmnopqrstuvwxyz";

/** The single letter assigned to the Nth pack slot (a, b, ..., z). */
export const toInventoryLetter = (index: number): string =>
	INVENTORY_LETTERS[index] ?? "?";

/**
 * The held items a targeted scroll can be pointed at, or undefined for a
 * kind that takes no target. Only the identify scroll does (original
 * Rogue's identify potion scroll: the player picks one potion). The shell
 * reads this to decide whether choosing "use" opens a target row list
 * instead of dispatching immediately — with no candidate at all it
 * dispatches the targetless use, which wastes the scroll as in the original.
 */
export const filterScrollTargets = (
	kind: ItemKind,
	inventory: readonly HeldItem[],
): readonly HeldItem[] | undefined =>
	isIdentifyScrollKind(kind)
		? inventory.filter((item) => IDENTIFY_SCROLL_TARGETS[kind](item.kind))
		: undefined;

/** Whether the verb menu offers "throw" for `item`: any weapon except the one currently wielded (original Rogue refuses to throw that one too). */
export const canThrowItem = (item: HeldItem): boolean =>
	item.kind === "weapon" && !item.equipped;

/** What can be done with a held item, as the verb menu lists them. "name" gives its kind a nickname (original Rogue's `c`, items/nicknames.ts); the throw-shortcut pair sets or clears the `t` key's weapon (items/throwShortcut.ts). */
export type ItemVerb =
	| "use"
	| "throw"
	| "register-throw-shortcut"
	| "clear-throw-shortcut"
	| "drop"
	| "name";

/**
 * The verb menu shown after a row is chosen, top to bottom: use, throw
 * and the `t` key's registration (only where canThrowItem allows — "clear"
 * for the weapon `throwShortcutItemId` names), drop, and name for a kind
 * still to be identified (canNicknameItem) — last, so drop stays where it was.
 */
export const listItemVerbs = (
	item: HeldItem,
	identifiedItemKinds: readonly ItemKind[],
	throwShortcutItemId: number | undefined,
): readonly ItemVerb[] => [
	"use",
	...(canThrowItem(item)
		? ([
				"throw",
				item.itemId === throwShortcutItemId
					? "clear-throw-shortcut"
					: "register-throw-shortcut",
			] as const)
		: []),
	"drop",
	...(canNicknameItem(item, identifiedItemKinds) ? (["name"] as const) : []),
];

/**
 * The action for a verb that needs nothing more: drop, or a targetless
 * use. Throwing, a wand's use and a filterScrollTargets kind's use ask
 * for a direction or a target first, so the shell handles those
 * (toDirectedAction, toTargetedUseAction).
 */
export const toItemVerbAction = (
	verb: "use" | "drop",
	item: HeldItem,
): Action =>
	verb === "use"
		? { type: "use-item", payload: { itemId: item.itemId } }
		: { type: "drop-item", payload: { itemId: item.itemId } };

/** Whether using `item` first asks which way — a wand, as original Rogue's do_zap(). */
export const hasDirectionPrompt = (item: HeldItem): boolean =>
	isWandKind(item.kind);

/** The action for `item` toward `direction` — the direction-prompt follow-up: a wand's zap (use), any other item's throw. */
export const toDirectedAction = (
	item: HeldItem,
	direction: Direction,
): Action =>
	hasDirectionPrompt(item)
		? { type: "use-item", payload: { itemId: item.itemId, direction } }
		: { type: "throw-item", payload: { itemId: item.itemId, direction } };

/** The use-item action for `sourceItem`, pointed at `targetItem` — the target-row-list follow-up to a filterScrollTargets kind. */
export const toTargetedUseAction = (
	sourceItem: HeldItem,
	targetItem: HeldItem,
): Action => ({
	type: "use-item",
	payload: { itemId: sourceItem.itemId, targetItemId: targetItem.itemId },
});
