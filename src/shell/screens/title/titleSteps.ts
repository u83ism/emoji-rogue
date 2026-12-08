import { toDirection } from "../../../game/keymap.ts";
import { LANGUAGES, type Language } from "../../i18n/language.ts";
import {
	clampIndex,
	PLAYING_SCREEN,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "../screenTypes.ts";
import { buildSetupScreen } from "./setupSteps.ts";

// Keypresses on the title — split out of screen.ts, which handles the
// rest (setupSteps.ts has 冒険の準備, which はじめから opens).

export type TitleMenuItem =
	| "new"
	| "continue"
	| "manual"
	| "catalog"
	| "ranking"
	| "replay"
	| "language"
	| "license"
	| "exit";

/** The title's menu, top to bottom — つづきから only while a save exists, リプレイ while a replay does. */
export const listTitleMenu = (
	hasSave: boolean,
	hasReplay: boolean,
): readonly TitleMenuItem[] => [
	"new",
	...(hasSave ? (["continue"] as const) : []),
	"manual",
	"catalog",
	"ranking",
	...(hasReplay ? (["replay"] as const) : []),
	"language",
	"license",
	"exit",
];

export const toTitleStep = (
	cursor: number,
	input: string,
	key: ScreenKey,
	hasSave: boolean,
	hasReplay: boolean,
	lastPlayerName: string | undefined,
	language: Language,
): ScreenStep => {
	const menu = listTitleMenu(hasSave, hasReplay);
	const direction = toDirection(input, key);
	if (direction === "north") {
		return {
			screen: { kind: "title", cursor: clampIndex(cursor - 1, menu.length) },
		};
	}
	if (direction === "south") {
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
			return { screen: buildSetupScreen(lastPlayerName) };
		case "continue":
			return { screen: PLAYING_SCREEN, effect: { type: "resume-run" } };
		case "manual":
			return { screen: { kind: "manual", page: 0, returnTo: "title" } };
		case "catalog":
			return {
				screen: { kind: "catalog-cover", cursor: 0, returnTo: "title" },
			};
		case "ranking":
			return { screen: { kind: "ranking", afterRun: false } };
		case "replay":
			return { screen: { kind: "replay" } };
		case "language":
			return {
				screen: { kind: "language", cursor: LANGUAGES.indexOf(language) },
			};
		case "license":
			return { screen: { kind: "license", page: 0 } };
		case "exit":
			return { screen: TITLE_SCREEN, effect: { type: "exit-app" } };
	}
};
