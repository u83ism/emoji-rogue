import {
	PLAYING_SCREEN,
	type Screen,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "./screenTypes.ts";
import { calculateTextWidth } from "./textPages/pagination.ts";

// Keypresses on 冒険の準備 (はじめから → the name and the seed): ↑↓ or Tab
// move between the two fields, Enter sets off, Esc goes back to the title.
// A paste arrives as one input of many characters, like an IME's commit.

export type SetupField = "name" | "seed";

export type SetupScreen = Extract<Screen, { readonly kind: "setup" }>;

/** The name a run gets when the field is left blank (original Rogue falls back to the login name). */
export const DEFAULT_PLAYER_NAME = "名無し";

/** Display columns a name may take — it has to fit on the tombstone and the ranking. */
export const PLAYER_NAME_MAX_COLUMNS = 16;

/** Seeds are typed as digits; 15 keeps them inside Number's exact-integer range. */
const SEED_MAX_DIGITS = 15;
const NON_DIGIT_PATTERN = /[^0-9]/g;
const FIRST_PRINTABLE_CODE = 0x20;
const DELETE_CODE = 0x7f;

/**
 * `text` without C0 controls and DEL: keys like Tab or Ctrl+letter arrive
 * as these, and a pasted line ends in one — never part of a name.
 */
const removeControlCharacters = (text: string): string =>
	Array.from(text)
		.filter((character) => {
			const code = character.codePointAt(0) ?? 0;
			return code >= FIRST_PRINTABLE_CODE && code !== DELETE_CODE;
		})
		.join("");

/** 冒険の準備 as はじめから opens it: last time's name offered, the cursor on it. */
export const buildSetupScreen = (
	lastPlayerName: string | undefined,
): Screen => ({
	kind: "setup",
	nameText: lastPlayerName ?? "",
	seedText: "",
	field: "name",
	showsSeedError: false,
});

/**
 * The typed seed: undefined for a blank field (a random seed), the number
 * when positive, null when rejected (0 — the same "finite, positive" rule
 * as `--seed=`, cliArgs.ts).
 */
export const parseSeedText = (seedText: string): number | undefined | null => {
	if (seedText === "") {
		return undefined;
	}
	const seed = Number(seedText);
	return seed > 0 ? seed : null;
};

/** The typed name, or DEFAULT_PLAYER_NAME when it is blank. */
export const normalizePlayerName = (nameText: string): string =>
	nameText.trim() === "" ? DEFAULT_PLAYER_NAME : nameText.trim();

/** `text` with `input` added, character by character, while it fits in PLAYER_NAME_MAX_COLUMNS. */
const appendToName = (text: string, input: string): string =>
	Array.from(input).reduce(
		(current, character) =>
			calculateTextWidth(current + character) <= PLAYER_NAME_MAX_COLUMNS
				? current + character
				: current,
		text,
	);

const editName = (nameText: string, input: string, key: ScreenKey): string => {
	if (key.backspace || key.delete) {
		return Array.from(nameText).slice(0, -1).join("");
	}
	return appendToName(nameText, removeControlCharacters(input));
};

const editSeed = (seedText: string, input: string, key: ScreenKey): string => {
	if (key.backspace || key.delete) {
		return seedText.slice(0, -1);
	}
	/* a paste keeps just its digits, so a copied "この冒険のシード: 42" types 42 */
	const digits = input.replace(NON_DIGIT_PATTERN, "");
	const typed = Array.from(input).length > 1 ? digits : input;
	return typed === digits &&
		typed !== "" &&
		seedText.length + typed.length <= SEED_MAX_DIGITS
		? seedText + typed
		: seedText;
};

export const advanceSetup = (
	setup: SetupScreen,
	input: string,
	key: ScreenKey,
): ScreenStep => {
	if (key.escape) {
		return { screen: TITLE_SCREEN };
	}
	if (key.return) {
		const seed = parseSeedText(setup.seedText);
		return seed === null
			? { screen: { ...setup, field: "seed", showsSeedError: true } }
			: {
					screen: PLAYING_SCREEN,
					effect: {
						type: "start-run",
						seed,
						playerName: normalizePlayerName(setup.nameText),
					},
				};
	}
	if (key.upArrow || key.downArrow || key.tab === true) {
		return {
			screen: {
				...setup,
				field: setup.field === "name" ? "seed" : "name",
				showsSeedError: false,
			},
		};
	}
	return {
		screen:
			setup.field === "name"
				? { ...setup, nameText: editName(setup.nameText, input, key) }
				: {
						...setup,
						seedText: editSeed(setup.seedText, input, key),
						showsSeedError: false,
					},
	};
};
