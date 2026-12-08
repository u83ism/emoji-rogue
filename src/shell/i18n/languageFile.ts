import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { type Language, toLanguage } from "./language.ts";

// The CLI's file for the language chosen on the title's language screen,
// beside the save in ~/.emoji-rogue/. The browser keeps the same in
// localStorage (web/browserPlatform.ts). The path parameter is for tests.

const LANGUAGE_FILE_PATH = join(homedir(), ".emoji-rogue", "language.txt");

/** The language chosen last time — undefined before the first choice, or for a file that names none. */
export const loadLanguage = (
	filePath: string = LANGUAGE_FILE_PATH,
): Language | undefined => {
	try {
		return toLanguage(readFileSync(filePath, "utf8").trim());
	} catch {
		return undefined; /* no file yet — nothing chosen so far */
	}
};

export const saveLanguage = (
	language: Language,
	filePath: string = LANGUAGE_FILE_PATH,
): void => {
	mkdirSync(dirname(filePath), { recursive: true });
	writeFileSync(filePath, language, "utf8");
};
