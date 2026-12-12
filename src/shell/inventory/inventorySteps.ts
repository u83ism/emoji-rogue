import {
	filterScrollTargets,
	hasDirectionPrompt,
	type ItemVerb,
	listItemVerbs,
	toDirectedAction,
	toItemVerbAction,
	toTargetedUseAction,
} from "../../game/inventoryKeymap.ts";
import type { Action, HeldItem } from "../../game/state.ts";
import { at } from "../../indexing.ts";
import { clampIndex } from "../screens/screenTypes.ts";
import { toNamingPhase, toNamingStep } from "./inventoryNaming.ts";
import {
	CLOSED_INVENTORY,
	type DirectionPhase,
	type InventoryKeypress,
	type InventoryPack,
	type InventoryPhase,
	type InventoryStep,
	type ListPhase,
	ROWS_PER_COLUMN,
	type TargetsPhase,
	type VerbsPhase,
} from "./inventoryPhase.ts";
import { calculateRowCursor } from "./rowCursor.ts";
import { toThrowablesStep } from "./throwShortcutSteps.ts";

// What one keypress does to the inventory overlay (inventoryPhase.ts):
// moves a cursor, types a nickname, goes one menu deeper or back, or
// completes an Action.

const closedWith = (action: Action): InventoryStep => ({
	phase: CLOSED_INVENTORY,
	action,
});

/** Choosing `verb` for the item: dispatch it, or ask for a target, a direction or a nickname first. */
const toVerbStep = (
	verbs: VerbsPhase,
	verb: ItemVerb,
	pack: InventoryPack,
): InventoryStep => {
	switch (verb) {
		case "use": {
			const candidates = filterScrollTargets(verbs.item.kind, pack.inventory);
			if (candidates !== undefined && candidates.length > 0) {
				return { phase: { kind: "targets", verbs, cursor: 0 } };
			}
			if (hasDirectionPrompt(verbs.item)) {
				return { phase: { kind: "direction", item: verbs.item, back: verbs } };
			}
			return closedWith(toItemVerbAction("use", verbs.item));
		}
		case "throw":
			return { phase: { kind: "direction", item: verbs.item, back: verbs } };
		case "register-throw-shortcut":
			return closedWith({
				type: "register-throw-shortcut",
				payload: { itemId: verbs.item.itemId },
			});
		case "clear-throw-shortcut":
			return closedWith({ type: "clear-throw-shortcut" });
		case "drop":
			return closedWith(toItemVerbAction("drop", verbs.item));
		case "name":
			return { phase: toNamingPhase(verbs, pack.itemNicknames) };
	}
};

const toListStep = (
	phase: ListPhase,
	keypress: InventoryKeypress,
	inventory: readonly HeldItem[],
): InventoryStep => {
	if (keypress.isEscape || keypress.input === "i") {
		return { phase: CLOSED_INVENTORY };
	}
	if (keypress.isReturn && inventory.length > 0) {
		const cursor = clampIndex(phase.cursor, inventory.length);
		return {
			phase: {
				kind: "verbs",
				item: at(inventory, cursor),
				cursor: 0,
				listCursor: cursor,
			},
		};
	}
	const cursor = calculateRowCursor(
		phase.cursor,
		keypress.direction,
		inventory.length,
		ROWS_PER_COLUMN,
	);
	return { phase: { kind: "list", cursor } };
};

const toVerbsStep = (
	phase: VerbsPhase,
	keypress: InventoryKeypress,
	pack: InventoryPack,
): InventoryStep => {
	if (keypress.isEscape) {
		return { phase: { kind: "list", cursor: phase.listCursor } };
	}
	const verbs = listItemVerbs(
		phase.item,
		pack.identifiedItemKinds,
		pack.throwShortcutItemId,
	);
	if (keypress.isReturn) {
		return toVerbStep(
			phase,
			at(verbs, clampIndex(phase.cursor, verbs.length)),
			pack,
		);
	}
	const cursor = calculateRowCursor(
		phase.cursor,
		keypress.direction,
		verbs.length,
		verbs.length,
	);
	return { phase: { ...phase, cursor } };
};

const toTargetsStep = (
	phase: TargetsPhase,
	keypress: InventoryKeypress,
	inventory: readonly HeldItem[],
): InventoryStep => {
	if (keypress.isEscape) {
		return { phase: phase.verbs };
	}
	const candidates =
		filterScrollTargets(phase.verbs.item.kind, inventory) ?? [];
	if (keypress.isReturn) {
		if (candidates.length === 0) {
			return { phase };
		}
		const target = at(candidates, clampIndex(phase.cursor, candidates.length));
		return closedWith(toTargetedUseAction(phase.verbs.item, target));
	}
	const cursor = calculateRowCursor(
		phase.cursor,
		keypress.direction,
		candidates.length,
		ROWS_PER_COLUMN,
	);
	return { phase: { ...phase, cursor } };
};

const toDirectionStep = (
	phase: DirectionPhase,
	keypress: InventoryKeypress,
): InventoryStep => {
	if (keypress.isEscape) {
		return { phase: phase.back };
	}
	if (keypress.direction === undefined) {
		return { phase };
	}
	return closedWith(toDirectedAction(phase.item, keypress.direction));
};

/** The overlay after one keypress, and the action it completed, if any. */
export const toInventoryStep = (
	phase: InventoryPhase,
	keypress: InventoryKeypress,
	pack: InventoryPack,
): InventoryStep => {
	switch (phase.kind) {
		case "closed":
			return { phase };
		case "list":
			return toListStep(phase, keypress, pack.inventory);
		case "verbs":
			return toVerbsStep(phase, keypress, pack);
		case "targets":
			return toTargetsStep(phase, keypress, pack.inventory);
		case "direction":
			return toDirectionStep(phase, keypress);
		case "throwables":
			return toThrowablesStep(phase, keypress, pack);
		case "naming":
			return toNamingStep(phase, keypress);
	}
};
