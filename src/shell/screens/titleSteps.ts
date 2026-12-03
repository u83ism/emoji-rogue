import {
	clampIndex,
	PLAYING_SCREEN,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "./screenTypes.js";
import { buildSetupScreen } from "./setupSteps.js";

// Keypresses on the title — split out of screen.ts, which handles the
// rest (setupSteps.ts has 冒険の準備, which はじめから opens).

export type TitleMenuItem =
	| "new"
	| "continue"
	| "manual"
	| "catalog"
	| "ranking"
	| "license"
	| "exit";

/** The title's menu, top to bottom — つづきから only while a save exists. */
export const listTitleMenu = (hasSave: boolean): readonly TitleMenuItem[] =>
	hasSave
		? ["new", "continue", "manual", "catalog", "ranking", "license", "exit"]
		: ["new", "manual", "catalog", "ranking", "license", "exit"];

export const advanceTitle = (
	cursor: number,
	input: string,
	key: ScreenKey,
	hasSave: boolean,
	lastPlayerName: string | undefined,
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
		case "license":
			return { screen: { kind: "license", page: 0 } };
		case "exit":
			return { screen: TITLE_SCREEN, effect: { type: "exit-app" } };
	}
};
