// Which language the game starts in: `--lang=en` on the command line, else
// the system's locale (LC_ALL / LANG, or the OS's own on Windows, where
// those are usually unset), else English. The browser reads
// navigator.language the same way (web/browserPlatform.ts).

/** The languages the game is written in. */
export type Language = "ja" | "en";

/** For a locale that names none of the game's languages. */
export const FALLBACK_LANGUAGE: Language = "en";

const LANGUAGE_ARGUMENT_PATTERN = /^--lang=(.+)$/;

/** The game's language for a locale or language tag ("ja_JP.UTF-8", "en-US", "ja"), or undefined for any other. */
export const toLanguage = (
	locale: string | undefined,
): Language | undefined => {
	const tag = locale?.toLowerCase() ?? "";
	if (tag.startsWith("ja")) {
		return "ja";
	}
	return tag.startsWith("en") ? "en" : undefined;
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
