import {
	findItemNickname,
	type ItemNickname,
} from "../../game/items/nicknames.ts";
import { editTypedText } from "../screens/typedText.ts";
import {
	CLOSED_INVENTORY,
	type InventoryKeypress,
	type InventoryStep,
	type NamingPhase,
	NICKNAME_MAX_COLUMNS,
	type VerbsPhase,
} from "./inventoryPhase.ts";

// Giving the chosen item's kind a nickname (original Rogue's `c`): the
// inventory overlay's one phase that reads keys as text.

/** Choosing "name": the nickname it has now offered to edit, as original Rogue's call() does. */
export const toNamingPhase = (
	verbs: VerbsPhase,
	itemNicknames: readonly ItemNickname[],
): NamingPhase => ({
	kind: "naming",
	verbs,
	text: findItemNickname(itemNicknames, verbs.item.kind) ?? "",
});

/** Typing the nickname: every key is text (`i` too) but Enter, which names the kind, and Esc, which goes back. */
export const toNamingStep = (
	phase: NamingPhase,
	keypress: InventoryKeypress,
): InventoryStep => {
	if (keypress.isEscape) {
		return { phase: phase.verbs };
	}
	if (keypress.isReturn) {
		return {
			phase: CLOSED_INVENTORY,
			action: {
				type: "name-item",
				payload: { itemId: phase.verbs.item.itemId, nickname: phase.text },
			},
		};
	}
	const text = editTypedText(
		phase.text,
		keypress.input,
		keypress.isErase,
		NICKNAME_MAX_COLUMNS,
	);
	return { phase: { ...phase, text } };
};
