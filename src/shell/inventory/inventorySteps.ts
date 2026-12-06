import {
	filterScrollTargets,
	hasDirectionPrompt,
	type ItemVerb,
	listItemVerbs,
	toDirectedAction,
	toItemVerbAction,
	toTargetedUseAction,
} from "../../game/inventoryKeymap.ts";
import type { Action, Direction, HeldItem } from "../../game/state.ts";
import { at } from "../../indexing.ts";
import { clampIndex } from "../screens/screenTypes.ts";
import {
	CLOSED_INVENTORY,
	type DirectionPhase,
	type InventoryKeypress,
	type InventoryPhase,
	type InventoryStep,
	type ListPhase,
	ROWS_PER_COLUMN,
	type TargetsPhase,
	type VerbsPhase,
} from "./inventoryPhase.ts";

// What one keypress does to the inventory overlay (inventoryPhase.ts):
// moves a cursor, goes one menu deeper or back, or completes an Action.

/**
 * The cursor after `direction` in a `count`-row list laid out in columns of
 * `rowsPerColumn`: up and down by one row, left and right by a column when
 * that column has a row to land on. Stops at the ends, as the title menu does.
 */
export const calculateRowCursor = (
	cursor: number,
	direction: Direction | undefined,
	count: number,
	rowsPerColumn: number,
): number => {
	switch (direction) {
		case "north":
			return clampIndex(cursor - 1, count);
		case "south":
			return clampIndex(cursor + 1, count);
		case "west":
			return cursor >= rowsPerColumn ? cursor - rowsPerColumn : cursor;
		case "east":
			return cursor < rowsPerColumn && count > rowsPerColumn
				? clampIndex(cursor + rowsPerColumn, count)
				: cursor;
		case "northwest":
		case "northeast":
		case "southwest":
		case "southeast":
		case undefined:
			return cursor;
	}
};

const closedWith = (action: Action): InventoryStep => ({
	phase: CLOSED_INVENTORY,
	action,
});

/** Choosing `verb` for the item: dispatch it, or ask for a target or a direction first. */
const toVerbStep = (
	verbs: VerbsPhase,
	verb: ItemVerb,
	inventory: readonly HeldItem[],
): InventoryStep => {
	switch (verb) {
		case "use": {
			const candidates = filterScrollTargets(verbs.item.kind, inventory);
			if (candidates !== undefined && candidates.length > 0) {
				return { phase: { kind: "targets", verbs, cursor: 0 } };
			}
			if (hasDirectionPrompt(verbs.item)) {
				return { phase: { kind: "direction", verbs } };
			}
			return closedWith(toItemVerbAction("use", verbs.item));
		}
		case "throw":
			return { phase: { kind: "direction", verbs } };
		case "drop":
			return closedWith(toItemVerbAction("drop", verbs.item));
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
	inventory: readonly HeldItem[],
): InventoryStep => {
	if (keypress.isEscape) {
		return { phase: { kind: "list", cursor: phase.listCursor } };
	}
	const verbs = listItemVerbs(phase.item);
	if (keypress.isReturn) {
		return toVerbStep(
			phase,
			at(verbs, clampIndex(phase.cursor, verbs.length)),
			inventory,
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
		return { phase: phase.verbs };
	}
	if (keypress.direction === undefined) {
		return { phase };
	}
	return closedWith(toDirectedAction(phase.verbs.item, keypress.direction));
};

/** The overlay after one keypress, and the action it completed, if any. */
export const toInventoryStep = (
	phase: InventoryPhase,
	keypress: InventoryKeypress,
	inventory: readonly HeldItem[],
): InventoryStep => {
	switch (phase.kind) {
		case "closed":
			return { phase };
		case "list":
			return toListStep(phase, keypress, inventory);
		case "verbs":
			return toVerbsStep(phase, keypress, inventory);
		case "targets":
			return toTargetsStep(phase, keypress, inventory);
		case "direction":
			return toDirectionStep(phase, keypress);
	}
};
