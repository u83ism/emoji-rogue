import { toGameEndStep } from "./gameEnd/gameEndSteps.ts";
import {
	CATALOG_KEY,
	DISCOVERIES_KEY,
	LOG_KEY,
	MANUAL_KEY,
	PLAYING_SCREEN,
	QUIT_KEY,
	type Screen,
	type ScreenContext,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "./screenTypes.ts";
import { toTextPageStep } from "./textPages/textPageSteps.ts";
import { toLanguageStep } from "./title/languageSteps.ts";
import { toSetupStep } from "./title/setupSteps.ts";
import { toTitleStep } from "./title/titleSteps.ts";

// How a keypress moves between the CLI's screens (screenTypes.ts has the
// vocabulary, titleSteps.ts the title, setupSteps.ts 冒険の準備,
// textPages/textPageSteps.ts the manual, 図鑑 and license). Pure: app.tsx
// carries out the returned effect.

/**
 * One keypress on `screen`. Undefined only while playing and the key isn't
 * one of the screen keys (`?`, `/`, `M`, `Q`) — the shell then hands it to the
 * game as usual.
 */
export const toScreenStep = (
	screen: Screen,
	input: string,
	key: ScreenKey,
	context: ScreenContext,
): ScreenStep | undefined => {
	switch (screen.kind) {
		case "title":
			return toTitleStep(
				screen.cursor,
				input,
				key,
				context.hasSave,
				context.hasReplay,
				context.lastPlayerName,
				context.language,
			);
		case "setup":
			return toSetupStep(screen, input, key, context.defaultPlayerName);
		case "language":
			return toLanguageStep(screen.cursor, input, key);
		case "manual":
		case "catalog-cover":
		case "catalog":
		case "license":
			return toTextPageStep(screen, input, key, context);
		case "playing":
			if (input === MANUAL_KEY) {
				return { screen: { kind: "manual", page: 0, returnTo: "playing" } };
			}
			if (input === CATALOG_KEY) {
				return {
					screen: { kind: "catalog-cover", cursor: 0, returnTo: "playing" },
				};
			}
			if (input === LOG_KEY) {
				return { screen: { kind: "log" } };
			}
			if (input === DISCOVERIES_KEY) {
				return { screen: { kind: "discoveries" } };
			}
			return input === QUIT_KEY
				? { screen: { kind: "confirming-quit" } }
				: undefined;
		case "log":
			/* any other key stays here: it must not play a turn unseen */
			return key.escape || input === LOG_KEY
				? { screen: PLAYING_SCREEN }
				: { screen };
		case "discoveries":
			return key.escape || input === DISCOVERIES_KEY
				? { screen: PLAYING_SCREEN }
				: { screen };
		case "confirming-quit":
			return input === "y" || input === "Y"
				? {
						screen: { kind: "game-end", page: 0 },
						effect: { type: "quit-run" },
					}
				: { screen: PLAYING_SCREEN };
		case "run-ended":
			return { screen: { kind: "game-end", page: 0 } };
		case "game-end":
			return toGameEndStep(screen.page, context.gameEndPageCount);
		case "ranking":
			return { screen: TITLE_SCREEN };
		case "replay":
			/* any other key is the playback's (useReplayPlayback.ts), never the game's */
			return key.escape || input === "q"
				? { screen: TITLE_SCREEN }
				: { screen };
	}
};
