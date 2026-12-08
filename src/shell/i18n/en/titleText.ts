import type { TitleMenuItem } from "../../screens/title/titleSteps.ts";

// The words of the screens before a run: the title's menu, the setup
// (setupScreen.tsx), and the note shown while the terminal is too small
// (terminalFit.tsx).

export const TITLE_MENU_LABELS: Readonly<Record<TitleMenuItem, string>> = {
	new: "New game",
	continue: "Continue",
	manual: "Controls",
	catalog: "Encyclopedia",
	ranking: "Ranking",
	replay: "Replay",
	language: "Language",
	license: "License",
	exit: "Quit",
};

export const TITLE_HINT = "↑↓ (j k) to choose, Enter";

export const LANGUAGE_TITLE = "Language";
export const LANGUAGE_HINT = "↑↓ (j k) to choose, Enter / Esc to go back";
/** Under the language list: who translated the languages other than Japanese. */
export const TRANSLATION_NOTICE =
	"Every language other than Japanese was translated with Claude";

/** The name a run gets when the field is left blank (original Rogue falls back to the login name). */
export const DEFAULT_PLAYER_NAME = "Nameless";

export const SETUP_TITLE = "Before you set out";
export const NAME_LABEL = "Name:   ";
export const SEED_LABEL = "Seed:   ";
export const SEED_HINT = "Type a number (blank for a random dungeon)";
export const SEED_ERROR = "The seed must be a number of 1 or more";
export const SETUP_HINT =
	"↑↓ or Tab for the field / Enter to set out / Esc to go back";

/** Under the name field: where the name shows, and how long it may be. */
export const formatNameHint = (maxFullWidthCharacters: number): string =>
	`Shown on the tombstone and the ranking (up to ${maxFullWidthCharacters * 2} letters; blank for "${DEFAULT_PLAYER_NAME}")`;

/** Shown instead of the game while the terminal is smaller than the map needs. */
export const formatTerminalTooSmall = (
	size: { readonly columns: number; readonly rows: number },
	required: { readonly columns: number; readonly rows: number },
): string =>
	`The terminal is too small (now ${size.columns}×${size.rows}). ` +
	`The whole map needs at least ${required.columns} columns × ${required.rows} rows. ` +
	"Widen the window, or make the text smaller (Ctrl+minus in Windows Terminal). The game shows up again as soon as it fits.";
