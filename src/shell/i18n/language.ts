// Which language the game starts in: `--lang=en` on the command line, else
// the system's locale (LC_ALL / LANG, or the OS's own on Windows, where
// those are usually unset), else English. The browser reads
// navigator.language the same way (web/browserPlatform.ts).

/** The languages the game is written in: Japanese, English, and Chinese in Simplified and Traditional characters. */
export type Language = "ja" | "en" | "zh-Hans" | "zh-Hant";

/** Locales written in Traditional characters: Taiwan, Hong Kong and Macau, or a tag that says so. */
const TRADITIONAL_CHINESE_PATTERN = /^zh[-_](hant|tw|hk|mo)\b/;

/** For a locale that names none of the game's languages. */
export const FALLBACK_LANGUAGE: Language = "en";

const LANGUAGE_ARGUMENT_PATTERN = /^--lang=(.+)$/;

/** The game's language for a locale or language tag ("ja_JP.UTF-8", "en-US", "zh-TW", "ja"), or undefined for any other. */
export const toLanguage = (
	locale: string | undefined,
): Language | undefined => {
	const tag = locale?.toLowerCase() ?? "";
	if (tag.startsWith("ja")) {
		return "ja";
	}
	if (tag.startsWith("zh")) {
		return TRADITIONAL_CHINESE_PATTERN.test(tag) ? "zh-Hant" : "zh-Hans";
	}
	return tag.startsWith("en") ? "en" : undefined;
};

/**
 * The first of `locales` (most preferred first, as the browser's
 * navigator.languages lists them) that names one of the game's languages —
 * so "de, ja" plays in Japanese rather than falling back to English.
 */
export const findLanguage = (
	locales: readonly string[],
): Language | undefined => {
	for (const locale of locales) {
		const language = toLanguage(locale);
		if (language !== undefined) {
			return language;
		}
	}
	return undefined;
};

/** The language a `--lang=<language>` CLI argument asks for, if one does. */
export const parseLanguageArgument = (
	argv: readonly string[],
): Language | undefined => {
	for (const argument of argv) {
		const match = LANGUAGE_ARGUMENT_PATTERN.exec(argument);
		const language = match === null ? undefined : toLanguage(match[1]);
		if (language !== undefined) {
			return language;
		}
	}
	return undefined;
};

/** Every language, in the order the language screen lists them. */
export const LANGUAGES: readonly Language[] = [
	"ja",
	"en",
	"zh-Hans",
	"zh-Hant",
];

/** Each language by its own name, as the language screen lists it whatever the language in use. */
export const LANGUAGE_AUTONYMS: Readonly<Record<Language, string>> = {
	ja: "日本語",
	en: "English",
	"zh-Hans": "简体中文",
	"zh-Hant": "繁體中文",
};
