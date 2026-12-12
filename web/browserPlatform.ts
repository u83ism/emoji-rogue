import licenseText from "../license.txt?raw";
import {
	buildReplayFileContent,
	parseReplayFileContent,
} from "../src/game/format/replayFormat.ts";
import {
	buildSaveFileContent,
	parseSaveFileContent,
} from "../src/game/format/saveFormat.ts";
import {
	FALLBACK_LANGUAGE,
	findLanguage,
	toLanguage,
} from "../src/shell/i18n/language.ts";
import { parseSeedArgument } from "../src/shell/platform/cliArgs.ts";
import type { Platform } from "../src/shell/platform/platform.ts";
import {
	buildRankingContent,
	parseRankingContent,
} from "../src/shell/ranking/rankingFormat.ts";

// The browser's Platform: the same save and replay formats as the CLI's
// files, kept in localStorage; the seed comes from `?seed=`; and leaving
// goes back to the title, since a page has no process to end.

/**
 * The page also bundles npm packages the CLI only installs; Vite writes
 * their notices beside the page (build.license in vite.config.ts).
 */
const BUNDLED_PACKAGES_NOTE = `
===========================================================================
The npm packages bundled into this page (React, Ink, xterm.js, ...) and
their licenses: third-party-licenses.md, next to this page.
`;

/* The key the hand-written browser shell used, so a save made before this page still resumes */
const SAVE_STORAGE_KEY = "emoji-rogue-save";
const REPLAY_STORAGE_KEY = "emoji-rogue-replay";
const PLAYER_NAME_STORAGE_KEY = "emoji-rogue-player-name";
const RANKING_STORAGE_KEY = "emoji-rogue-ranking";
const LANGUAGE_STORAGE_KEY = "emoji-rogue-language";

/** `?seed=` read with the CLI's own `--seed=` rule (finite and positive). */
const readSeedFromUrl = (): number | undefined => {
	const value = new URLSearchParams(window.location.search).get("seed");
	return value === null ? undefined : parseSeedArgument([`--seed=${value}`]);
};

export const createBrowserPlatform = (): Platform => ({
	/* the page's terminal counts columns exactly as Ink does (inkWidths.ts), so no glyph needs padding */
	terminalProfile: "standard",
	/* the language chosen last time, else the first of the browser's preferred languages the game has */
	loadLanguage: () =>
		toLanguage(
			window.localStorage.getItem(LANGUAGE_STORAGE_KEY) ?? undefined,
		) ??
		findLanguage(
			navigator.languages.length > 0
				? navigator.languages
				: [navigator.language],
		) ??
		FALLBACK_LANGUAGE,
	saveLanguage: (language) =>
		window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language),
	seed: readSeedFromUrl(),
	loadSave: () => {
		const content = window.localStorage.getItem(SAVE_STORAGE_KEY);
		if (content === null) {
			return { kind: "none" };
		}
		const parsed = parseSaveFileContent(content);
		if (!parsed.ok) {
			window.localStorage.removeItem(SAVE_STORAGE_KEY);
			return { kind: "corrupted" };
		}
		return { kind: "loaded", run: parsed.value };
	},
	saveGame: (run) =>
		window.localStorage.setItem(SAVE_STORAGE_KEY, buildSaveFileContent(run)),
	deleteSave: () => window.localStorage.removeItem(SAVE_STORAGE_KEY),
	loadReplay: () => {
		const content = window.localStorage.getItem(REPLAY_STORAGE_KEY);
		const parsed =
			content === null ? undefined : parseReplayFileContent(content);
		return parsed?.ok ? parsed.value : undefined;
	},
	saveReplay: (replay) =>
		window.localStorage.setItem(
			REPLAY_STORAGE_KEY,
			buildReplayFileContent(replay),
		),
	leaveTo: "title",
	readLicenseText: () => licenseText + BUNDLED_PACKAGES_NOTE,
	loadPlayerName: () =>
		window.localStorage.getItem(PLAYER_NAME_STORAGE_KEY) ?? undefined,
	savePlayerName: (name) =>
		window.localStorage.setItem(PLAYER_NAME_STORAGE_KEY, name),
	loadRanking: () => {
		const content = window.localStorage.getItem(RANKING_STORAGE_KEY);
		const parsed = content === null ? undefined : parseRankingContent(content);
		return parsed?.ok === true ? parsed.value : [];
	},
	saveRanking: (ranking) =>
		window.localStorage.setItem(
			RANKING_STORAGE_KEY,
			buildRankingContent(ranking),
		),
});
