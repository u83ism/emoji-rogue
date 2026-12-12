import {
	filterThrowableItems,
	findThrowShortcutItem,
} from "../../game/items/throwShortcut.ts";
import { at } from "../../indexing.ts";
import { clampIndex } from "../screens/screenTypes.ts";
import {
	CLOSED_INVENTORY,
	type InventoryKeypress,
	type InventoryPack,
	type InventoryPhase,
	type InventoryStep,
	ROWS_PER_COLUMN,
	type ThrowablesPhase,
} from "./inventoryPhase.ts";
import { calculateRowCursor } from "./rowCursor.ts";

// The `t` key on the map (items/throwShortcut.ts): straight to the
// direction for the registered weapon, or first a list to pick one from.

/** The overlay `t` opens: the registered weapon's direction prompt (Esc back to the map), else the list of weapons that can be thrown. */
export const toThrowShortcutPhase = (pack: InventoryPack): InventoryPhase => {
	const item = findThrowShortcutItem(pack);
	return item === undefined
		? { kind: "throwables", cursor: 0 }
		: { kind: "direction", item, back: CLOSED_INVENTORY };
};

/** One keypress on `t`'s list: Enter registers the weapon under the cursor and asks its direction. */
export const toThrowablesStep = (
	phase: ThrowablesPhase,
	keypress: InventoryKeypress,
	pack: InventoryPack,
): InventoryStep => {
	if (keypress.isEscape) {
		return { phase: CLOSED_INVENTORY };
	}
	const candidates = filterThrowableItems(pack.inventory);
	if (keypress.isReturn) {
		if (candidates.length === 0) {
			return { phase };
		}
		const item = at(candidates, clampIndex(phase.cursor, candidates.length));
		return {
			phase: { kind: "direction", item, back: phase },
			action: {
				type: "register-throw-shortcut",
				payload: { itemId: item.itemId },
			},
		};
	}
	const cursor = calculateRowCursor(
		phase.cursor,
		keypress.direction,
		candidates.length,
		ROWS_PER_COLUMN,
	);
	return { phase: { ...phase, cursor } };
};
