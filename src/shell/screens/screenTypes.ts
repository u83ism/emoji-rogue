// The vocabulary of the CLI's screens (screen.ts has the transitions).
// Deliberately outside GameState: GameState is the run itself (saved,
// replayed), and whether the manual is open is not part of the run
// (docs/tasks/game.md, 2026-11-28). Effects the shell has to carry out
// (start or resume a run, exit) come back as data.

export type ReturnTarget = "title" | "playing";

export type Screen =
	| { readonly kind: "title"; readonly cursor: number }
	/** 冒険の準備: the seed being typed, and whether the last Enter rejected it. */
	| {
			readonly kind: "setup";
			readonly seedText: string;
			readonly showsSeedError: boolean;
	  }
	| {
			readonly kind: "manual";
			readonly page: number;
			readonly returnTo: ReturnTarget;
	  }
	/** The 図鑑's cover: its sections, one picked with ↑↓ before any page. */
	| {
			readonly kind: "catalog-cover";
			readonly cursor: number;
			readonly returnTo: ReturnTarget;
	  }
	| {
			readonly kind: "catalog";
			readonly page: number;
			readonly returnTo: ReturnTarget;
	  }
	/** The license notices, opened from the title only. */
	| { readonly kind: "license"; readonly page: number }
	| { readonly kind: "playing" }
	/** Original Rogue's `Q`: "really quit?" over the map, `y` to confirm. */
	| { readonly kind: "confirming-quit" }
	/** Dead or won: the last frame stays up until a key returns to the title. */
	| { readonly kind: "run-ended" };

export type ScreenEffect =
	| { readonly type: "start-run"; readonly seed: number | undefined }
	| { readonly type: "resume-run" }
	/** The quit was confirmed: end the run (the reducer's `quit` action). */
	| { readonly type: "quit-run" }
	| { readonly type: "exit-app" };

export interface ScreenStep {
	readonly screen: Screen;
	readonly effect?: ScreenEffect;
}

/** The fields of Ink's `Key` the transitions read. */
export interface ScreenKey {
	readonly upArrow: boolean;
	readonly downArrow: boolean;
	readonly leftArrow: boolean;
	readonly rightArrow: boolean;
	readonly return: boolean;
	readonly escape: boolean;
	readonly backspace: boolean;
	readonly delete: boolean;
}

export interface ScreenContext {
	readonly hasSave: boolean;
	readonly manualPageCount: number;
	readonly catalogPageCount: number;
	readonly licensePageCount: number;
	/** The first page of each catalog section, ascending — ↑↓ jump between them. */
	readonly catalogSectionStarts: readonly number[];
}

export const TITLE_SCREEN: Screen = { kind: "title", cursor: 0 };
export const PLAYING_SCREEN: Screen = { kind: "playing" };

/** Keeps `value` inside 0 … count-1. */
export const clampIndex = (value: number, count: number): number =>
	Math.min(Math.max(value, 0), Math.max(count - 1, 0));
