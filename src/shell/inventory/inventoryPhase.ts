import type { Action, Direction, HeldItem } from "../../game/state.ts";

// The inventory overlay's phases: which cursor menu is on screen and where
// its cursor is. Shell display state only — never part of GameState, never
// saved; the Action a phase ends in names items by id, so replays don't
// depend on the pack's order (game-notes.md, カーソル方式の採用を決定,
// 2026-07-18). What a keypress does to a phase is inventorySteps.ts.

/** Rows per column in a row list — two columns of this hold all INVENTORY_CAPACITY (26) rows inside the overlay's map-height box. */
export const ROWS_PER_COLUMN = 13;

/** The pack, one row per held item. */
export interface ListPhase {
	readonly kind: "list";
	readonly cursor: number;
}

/** What to do with the chosen item (listItemVerbs); `listCursor` is where Esc goes back to. */
export interface VerbsPhase {
	readonly kind: "verbs";
	readonly item: HeldItem;
	readonly cursor: number;
	readonly listCursor: number;
}

/** Which held item a targeted scroll (the identify scroll) applies to. */
export interface TargetsPhase {
	readonly kind: "targets";
	readonly verbs: VerbsPhase;
	readonly cursor: number;
}

/** The weapon picked to throw, or the wand to zap, waiting for its direction. */
export interface DirectionPhase {
	readonly kind: "direction";
	readonly verbs: VerbsPhase;
}

export type InventoryPhase =
	| { readonly kind: "closed" }
	| ListPhase
	| VerbsPhase
	| TargetsPhase
	| DirectionPhase;

export const CLOSED_INVENTORY: InventoryPhase = { kind: "closed" };
export const OPENED_INVENTORY: InventoryPhase = { kind: "list", cursor: 0 };

/** One keypress, as the overlay reads it. */
export interface InventoryKeypress {
	readonly input: string;
	readonly isReturn: boolean;
	readonly isEscape: boolean;
	/** The direction the key stands for (keymap.ts's toDirection), if any. */
	readonly direction: Direction | undefined;
}

export interface InventoryStep {
	readonly phase: InventoryPhase;
	/** Set when the keypress completed an action — the overlay is closed by then. */
	readonly action?: Action;
}
