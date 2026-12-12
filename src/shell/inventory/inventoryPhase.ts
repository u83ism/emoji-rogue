import type {
	Action,
	Direction,
	GameState,
	HeldItem,
} from "../../game/state.ts";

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

/** A nickname being typed for the chosen item's kind (original Rogue's `c`); `text` is what is typed so far. */
export interface NamingPhase {
	readonly kind: "naming";
	readonly verbs: VerbsPhase;
	readonly text: string;
}

/** Display columns a nickname may take — it shares an inventory row (half the map's width) with the item's look. */
export const NICKNAME_MAX_COLUMNS = 20;

/**
 * The weapon picked to throw, or the wand to zap, waiting for its
 * direction. `back` is where Esc goes: the verb menu it came from, the
 * `t` key's list, or the map for a registered weapon (throwShortcut.ts).
 */
export interface DirectionPhase {
	readonly kind: "direction";
	readonly item: HeldItem;
	readonly back: InventoryPhase;
}

/** The weapons `t` offers to throw when none usable is registered (items/throwShortcut.ts's filterThrowableItems). */
export interface ThrowablesPhase {
	readonly kind: "throwables";
	readonly cursor: number;
}

export type InventoryPhase =
	| { readonly kind: "closed" }
	| ListPhase
	| VerbsPhase
	| TargetsPhase
	| DirectionPhase
	| ThrowablesPhase
	| NamingPhase;

export const CLOSED_INVENTORY: InventoryPhase = { kind: "closed" };
export const OPENED_INVENTORY: InventoryPhase = { kind: "list", cursor: 0 };

/** What of the run the overlay reads: the pack, and what is known and called of its kinds. */
export type InventoryPack = Pick<
	GameState,
	"inventory" | "identifiedItemKinds" | "itemNicknames" | "throwShortcutItemId"
>;

/** One keypress, as the overlay reads it. */
export interface InventoryKeypress {
	readonly input: string;
	readonly isReturn: boolean;
	readonly isEscape: boolean;
	/** Backspace or Delete — erases while a nickname is typed. */
	readonly isErase: boolean;
	/** The direction the key stands for (keymap.ts's toDirection), if any. */
	readonly direction: Direction | undefined;
}

export interface InventoryStep {
	readonly phase: InventoryPhase;
	/** Set when the keypress completed an action — the overlay is closed by then, except after choosing a weapon from the `t` key's list, which registers it and goes on to ask its direction. */
	readonly action?: Action;
}
