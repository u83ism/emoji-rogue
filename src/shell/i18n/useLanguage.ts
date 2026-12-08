import { useMemo, useState } from "react";
import {
	buildTextPages,
	type TextPages,
} from "../screens/textPages/textPages.ts";
import type { Language } from "./language.ts";
import { WORDINGS, type Wording } from "./wording.ts";

// The language the app is in, as React state: the platform's choice at
// start (a saved choice, the command line or the system's locale), then
// whatever the title's language screen switches to. The text pages are
// words too, so they are rebuilt with the language.

/** What the app needs to start in a language and keep a new choice. */
export interface LanguageStore {
	readonly loadLanguage: () => Language;
	readonly saveLanguage: (language: Language) => void;
	readonly readLicenseText: () => string;
}

export interface LanguageHold {
	readonly language: Language;
	readonly wording: Wording;
	readonly pages: TextPages;
	/** Switches to `language` and keeps it for next time (the platform's file or storage). */
	readonly saveLanguage: (language: Language) => void;
}

export const useLanguage = (store: LanguageStore): LanguageHold => {
	const [language, setLanguage] = useState(store.loadLanguage);
	const [licenseText] = useState(store.readLicenseText);
	const wording = WORDINGS[language];
	const pages = useMemo(
		() => buildTextPages(licenseText, wording),
		[licenseText, wording],
	);
	return {
		language,
		wording,
		pages,
		saveLanguage: (next) => {
			store.saveLanguage(next);
			setLanguage(next);
		},
	};
};
