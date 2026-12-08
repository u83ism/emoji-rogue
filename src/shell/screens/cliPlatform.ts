import { readFileSync } from "node:fs";
import { parseTerminalProfile } from "../../renderer/index.ts";
import { parseSeedArgument } from "../cliArgs.ts";
import {
	FALLBACK_LANGUAGE,
	parseLanguageArgument,
	toLanguage,
} from "../i18n/language.ts";
import { loadLanguage, saveLanguage } from "../i18n/languageFile.ts";
import {
	loadPlayerName,
	loadRanking,
	savePlayerName,
	saveRanking,
} from "../ranking/rankingFile.ts";
import { loadReplay, saveReplay } from "../replayFile.ts";
import {
	deleteSavedGame,
	loadSavedGameState,
	saveGameState,
} from "../saveFile.ts";
import type { Platform } from "./platform.ts";

// The CLI's Platform: the terminal app's effects land in files under
// ~/.emoji-rogue/, and leaving ends the process. Split out of main.tsx
// (2026-12-04) so it can be tested without starting the app; building it
// touches nothing — only calling its functions does.

/**
 * The CLI's Platform for this command line (`argv` without node and the
 * script), `TERM_PROGRAM` and the system's locale. `licenseUrl` comes from main.tsx: src/main.tsx
 * and dist/main.mjs both sit one folder below license.txt, which this file does not.
 */
export const buildCliPlatform = (
	argv: readonly string[],
	termProgram: string | undefined,
	licenseUrl: URL,
	locale?: string,
): Platform => ({
	terminalProfile: parseTerminalProfile(termProgram),
	/* `--lang=` first, then the language chosen last time, then the system's */
	loadLanguage: () =>
		parseLanguageArgument(argv) ??
		loadLanguage() ??
		toLanguage(locale) ??
		FALLBACK_LANGUAGE,
	saveLanguage: (language) => saveLanguage(language),
	seed: parseSeedArgument(argv),
	loadSave: () => loadSavedGameState(),
	saveGame: (run) => saveGameState(run),
	deleteSave: () => deleteSavedGame(),
	loadReplay: () => loadReplay(),
	saveReplay: (replay) => saveReplay(replay),
	leaveTo: "exit",
	readLicenseText: () => readFileSync(licenseUrl, "utf8"),
	loadPlayerName: () => loadPlayerName(),
	savePlayerName: (name) => savePlayerName(name),
	loadRanking: () => loadRanking(),
	saveRanking: (ranking) => saveRanking(ranking),
});
