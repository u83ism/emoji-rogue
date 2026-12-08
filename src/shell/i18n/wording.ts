import * as enAppearanceNames from "./en/appearanceNames.ts";
import * as enDungeonEventMessages from "./en/dungeonEventMessages.ts";
import * as enEventMessages from "./en/eventMessages.ts";
import * as enGameEndText from "./en/gameEndText.ts";
import * as enGameNames from "./en/gameNames.ts";
import * as enInventoryText from "./en/inventoryText.ts";
import * as enItemEventMessages from "./en/itemEventMessages.ts";
import * as enMessages from "./en/messages.ts";
import * as enStatusText from "./en/statusText.ts";
import * as enSystemMessages from "./en/systemMessages.ts";
import * as enTextPageText from "./en/textPageText.ts";
import * as enTitleText from "./en/titleText.ts";
import * as jaAppearanceNames from "./ja/appearanceNames.ts";
import * as jaDungeonEventMessages from "./ja/dungeonEventMessages.ts";
import * as jaEventMessages from "./ja/eventMessages.ts";
import * as jaGameEndText from "./ja/gameEndText.ts";
import * as jaGameNames from "./ja/gameNames.ts";
import * as jaInventoryText from "./ja/inventoryText.ts";
import * as jaItemEventMessages from "./ja/itemEventMessages.ts";
import * as jaMessages from "./ja/messages.ts";
import * as jaStatusText from "./ja/statusText.ts";
import * as jaSystemMessages from "./ja/systemMessages.ts";
import * as jaTextPageText from "./ja/textPageText.ts";
import * as jaTitleText from "./ja/titleText.ts";
import type { Language } from "./language.ts";

// One language's words, bundled: every file of a language's folder under
// its own name. The app picks one bundle (App, from the chosen language)
// and hands it down to each screen, which reads its words from there
// instead of importing a language's files — so a language is swapped in
// one place. A language is a folder (ja/, en/) with the same files and
// exports; the Wording type, made from the Japanese bundle, checks that
// nothing is missing.

const JA_WORDING_MODULES = {
	appearanceNames: jaAppearanceNames,
	dungeonEventMessages: jaDungeonEventMessages,
	eventMessages: jaEventMessages,
	gameEndText: jaGameEndText,
	gameNames: jaGameNames,
	inventoryText: jaInventoryText,
	itemEventMessages: jaItemEventMessages,
	messages: jaMessages,
	statusText: jaStatusText,
	systemMessages: jaSystemMessages,
	textPageText: jaTextPageText,
	titleText: jaTitleText,
};

const EN_WORDING_MODULES = {
	appearanceNames: enAppearanceNames,
	dungeonEventMessages: enDungeonEventMessages,
	eventMessages: enEventMessages,
	gameEndText: enGameEndText,
	gameNames: enGameNames,
	inventoryText: enInventoryText,
	itemEventMessages: enItemEventMessages,
	messages: enMessages,
	statusText: enStatusText,
	systemMessages: enSystemMessages,
	textPageText: enTextPageText,
	titleText: enTitleText,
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

export const WORDINGS: Readonly<Record<Language, Wording>> = {
	ja: JA_WORDING,
	en: EN_WORDING_MODULES,
};
