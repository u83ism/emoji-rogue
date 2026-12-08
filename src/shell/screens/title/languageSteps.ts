import { toDirection } from "../../../game/keymap.ts";
import { LANGUAGES } from "../../i18n/language.ts";
import {
	clampIndex,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "../screenTypes.ts";

// Keypresses on the language screen (opened from the title): ↑↓ move,
// Enter switches to the language under the cursor, Esc goes back as it was.

export const toLanguageStep = (
	cursor: number,
	input: string,
	key: ScreenKey,
): ScreenStep => {
	const direction = toDirection(input, key);
	if (direction === "north" || direction === "south") {
		return {
			screen: {
				kind: "language",
				cursor: clampIndex(
					cursor + (direction === "north" ? -1 : 1),
					LANGUAGES.length,
				),
			},
		};
	}
	if (key.escape) {
		return { screen: TITLE_SCREEN };
	}
	const language = LANGUAGES[clampIndex(cursor, LANGUAGES.length)];
	return key.return && language !== undefined
		? { screen: TITLE_SCREEN, effect: { type: "choose-language", language } }
		: { screen: { kind: "language", cursor } };
};
