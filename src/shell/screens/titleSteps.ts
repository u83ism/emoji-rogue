import {
	clampIndex,
	PLAYING_SCREEN,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "./screenTypes.js";

// Keypresses on the title and on 冒険の準備 (the seed entry that
// はじめから opens) — split out of screen.ts, which handles the rest.

export type TitleMenuItem =
	| "new"
	| "continue"
	| "manual"
	| "catalog"
	| "license"
	| "exit";

/** The title's menu, top to bottom — つづきから only while a save exists. */
export const listTitleMenu = (hasSave: boolean): readonly TitleMenuItem[] =>
	hasSave
		? ["new", "continue", "manual", "catalog", "license", "exit"]
		: ["new", "manual", "catalog", "license", "exit"];

/** Seeds are typed as digits; 15 keeps them inside Number's exact-integer range. */
const SEED_MAX_DIGITS = 15;
const DIGIT_PATTERN = /^[0-9]$/;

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

export const advanceTitle = (
	cursor: number,
	input: string,
	key: ScreenKey,
	hasSave: boolean,
): ScreenStep => {
	const menu = listTitleMenu(hasSave);
	if (key.upArrow || input === "k") {
		return {
			screen: { kind: "title", cursor: clampIndex(cursor - 1, menu.length) },
		};
	}
	if (key.downArrow || input === "j") {
		return {
			screen: { kind: "title", cursor: clampIndex(cursor + 1, menu.length) },
		};
	}
	if (!key.return) {
		return { screen: { kind: "title", cursor } };
	}
	const item = menu[clampIndex(cursor, menu.length)] ?? "new";
	switch (item) {
		case "new":
			return { screen: { kind: "setup", seedText: "", showsSeedError: false } };
		case "continue":
			return { screen: PLAYING_SCREEN, effect: { type: "resume-run" } };
		case "manual":
			return { screen: { kind: "manual", page: 0, returnTo: "title" } };
		case "catalog":
			return {
				screen: { kind: "catalog-cover", cursor: 0, returnTo: "title" },
			};
		case "license":
			return { screen: { kind: "license", page: 0 } };
		case "exit":
			return { screen: TITLE_SCREEN, effect: { type: "exit-app" } };
	}
};

export const advanceSetup = (
	seedText: string,
	input: string,
	key: ScreenKey,
): ScreenStep => {
	if (key.escape) {
		return { screen: TITLE_SCREEN };
	}
	if (key.return) {
		const seed = parseSeedText(seedText);
		return seed === null
			? { screen: { kind: "setup", seedText, showsSeedError: true } }
			: { screen: PLAYING_SCREEN, effect: { type: "start-run", seed } };
	}
	const nextText =
		key.backspace || key.delete
			? seedText.slice(0, -1)
			: DIGIT_PATTERN.test(input) && seedText.length < SEED_MAX_DIGITS
				? seedText + input
				: seedText;
	return {
		screen: { kind: "setup", seedText: nextText, showsSeedError: false },
	};
};
