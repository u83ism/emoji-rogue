import * as appearanceNames from "./ja/appearanceNames.ts";
import * as dungeonEventMessages from "./ja/dungeonEventMessages.ts";
import * as eventMessages from "./ja/eventMessages.ts";
import * as gameEndText from "./ja/gameEndText.ts";
import * as gameNames from "./ja/gameNames.ts";
import * as inventoryText from "./ja/inventoryText.ts";
import * as itemEventMessages from "./ja/itemEventMessages.ts";
import * as messages from "./ja/messages.ts";
import * as statusText from "./ja/statusText.ts";
import * as systemMessages from "./ja/systemMessages.ts";
import * as textPageText from "./ja/textPageText.ts";
import * as titleText from "./ja/titleText.ts";

// One language's words, bundled: every file of i18n/ja/ under its own name.
// The app picks one bundle (App, from the chosen language) and hands it
// down to each screen, which reads its words from there instead of
// importing a language's files — so a language is swapped in one place.
// A new language is a folder beside ja/ with the same files and exports;
// the Wording type checks that nothing is missing.

const JA_WORDING_MODULES = {
	appearanceNames,
	dungeonEventMessages,
	eventMessages,
	gameEndText,
	gameNames,
	inventoryText,
	itemEventMessages,
	messages,
	statusText,
	systemMessages,
	textPageText,
	titleText,
};

/**
 * A type with its string literals widened to string, all the way down — a
 * language's words are its own, so another language's bundle only has to
 * match the shape, not the Japanese text.
 */
type Widen<T> = T extends string
	? string
	: T extends (...args: infer Parameters) => infer Result
		? (...args: Parameters) => Widen<Result>
		: /* a mapped type over an array or tuple keeps it one (the manual's [label, keys] rows) */
			T extends object
			? { readonly [Key in keyof T]: Widen<T[Key]> }
			: T;

export type Wording = Widen<typeof JA_WORDING_MODULES>;

export const JA_WORDING: Wording = JA_WORDING_MODULES;
