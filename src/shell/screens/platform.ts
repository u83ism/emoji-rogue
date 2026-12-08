import type { SavedRun } from "../../game/format/saveFormat.ts";
import type { TerminalProfile } from "../../renderer/index.ts";
import type { Language } from "../i18n/language.ts";
import type { RankingStore } from "../ranking/useRanking.ts";
import type { LoadSaveOutcome } from "../saveFile.ts";
import type { ReplayStore } from "./replay/useReplayPlayback.ts";

// What the terminal app (app.tsx) asks of where it runs. The CLI
// (src/main.tsx) writes files under ~/.emoji-rogue/ and ends its process;
// the browser (web/browserPlatform.ts) keeps the same in localStorage.

/** Where the app's effects land — the only thing the CLI and the browser do differently. */
export interface Platform extends RankingStore, ReplayStore {
	readonly terminalProfile: TerminalProfile;
	/** The language the app starts in (CLI `--lang=` or the locale, the browser's navigator.language). */
	readonly language: Language;
	/** A seed that skips the title and starts that dungeon (CLI `--seed=`, browser `?seed=`). */
	readonly seed: number | undefined;
	readonly loadSave: () => LoadSaveOutcome;
	readonly saveGame: (run: SavedRun) => void;
	readonly deleteSave: () => void;
	/**
	 * What leaving (やめる, or the suspend-save on S) does: the CLI ends its
	 * process; a browser page has no process to end, so it goes back to the title.
	 */
	readonly leaveTo: "exit" | "title";
	/** license.txt, shown on the title's ライセンス screen. */
	readonly readLicenseText: () => string;
	/** The name typed last time (undefined on a first run), and keeping the one just typed. */
	readonly loadPlayerName: () => string | undefined;
	readonly savePlayerName: (name: string) => void;
}
