// The vocabulary of the CLI's screens (screen.ts has the transitions).
// Deliberately outside GameState: GameState is the run itself (saved,
// replayed), and whether the manual is open is not part of the run
// (docs/tasks/game.md, 2026-11-28). Effects the shell has to carry out
// (start or resume a run, exit) come back as data.

import type { Language } from "../i18n/language.ts";

export type ReturnTarget = "title" | "playing";

/** Original Rogue's keys: `?` help, `/` identify a symbol, `Q` quit (command.c). */
export const MANUAL_KEY = "?";
export const CATALOG_KEY = "/";
export const QUIT_KEY = "Q";
/** Looking back over the log — not original Rogue's ^P, which terminals such as VS Code's take for themselves (本人, 2026-12-06); moved off `L` when Shift+l became running east, as in the original (本人, 2026-12-11). */
export const LOG_KEY = "M";
/** Original Rogue's `D`: what the run has found out about potions, scrolls, rings and wands, and the nicknames given to the rest. */
export const DISCOVERIES_KEY = "D";

export type Screen =
	| { readonly kind: "title"; readonly cursor: number }
	/** 冒険の準備: the name and seed being typed, which of the two has the cursor, and whether the last Enter rejected the seed. */
	| {
			readonly kind: "setup";
			readonly nameText: string;
			readonly seedText: string;
			readonly field: "name" | "seed";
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
	/** The retained log (GameState.events) in the map's place, opened with LOG_KEY mid-run. */
	| { readonly kind: "log" }
	/** The discoveries (DISCOVERIES_KEY) in the map's place, mid-run. */
	| { readonly kind: "discoveries" }
	/** Original Rogue's `Q`: "really quit?" over the map, `y` to confirm. */
	| { readonly kind: "confirming-quit" }
	/** Dead or won: the last frame stays up until a key moves on to the ending. */
	| { readonly kind: "run-ended" }
	/** The finished run's ending — the tombstone, the quit notice, or a win's two pages (gameEnd/). */
	| { readonly kind: "game-end"; readonly page: number }
	/** The top ten — `afterRun` marks the run that just ended (opened from the title, nothing is marked). */
	| { readonly kind: "ranking"; readonly afterRun: boolean }
	/** Watching the last replay (replayPlayback.ts holds where it is). */
	| { readonly kind: "replay" }
	/** Choosing the language, from the title: the cursor indexes LANGUAGES. */
	| { readonly kind: "language"; readonly cursor: number };

export type ScreenEffect =
	| {
			readonly type: "start-run";
			readonly seed: number | undefined;
			readonly playerName: string;
	  }
	| { readonly type: "resume-run" }
	/** The quit was confirmed: end the run (the reducer's `quit` action). */
	| { readonly type: "quit-run" }
	| { readonly type: "exit-app" }
	/** The language screen's Enter: switch to `language` and keep it for next time. */
	| { readonly type: "choose-language"; readonly language: Language };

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
	/** Moves between 冒険の準備's fields; optional so tests can leave it out. */
	readonly tab?: boolean;
}

export interface ScreenContext {
	readonly hasSave: boolean;
	readonly hasReplay: boolean;
	/** The name typed last time, offered again on 冒険の準備. */
	readonly lastPlayerName: string | undefined;
	/** What a blank name becomes, in the chosen language. */
	readonly defaultPlayerName: string;
	/** The language in use — the language screen opens with it selected. */
	readonly language: Language;
	readonly manualPageCount: number;
	readonly catalogPageCount: number;
	readonly licensePageCount: number;
	/** Pages the finished run's ending has (gameEnd/gameEndSteps.ts). */
	readonly gameEndPageCount: number;
	/** The first page of each catalog section, ascending — ↑↓ jump between them. */
	readonly catalogSectionStarts: readonly number[];
}

export const TITLE_SCREEN: Screen = { kind: "title", cursor: 0 };
export const PLAYING_SCREEN: Screen = { kind: "playing" };

/** Keeps `value` inside 0 … count-1. */
export const clampIndex = (value: number, count: number): number =>
	Math.min(Math.max(value, 0), Math.max(count - 1, 0));
