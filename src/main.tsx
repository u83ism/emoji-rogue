import { readFileSync } from "node:fs";
import { render } from "ink";
import { parseTerminalProfile } from "./renderer/index.js";
import { parseSeedArgument } from "./shell/cliArgs.js";
import {
	loadPlayerName,
	loadRanking,
	savePlayerName,
	saveRanking,
} from "./shell/ranking/rankingFile.js";
import { saveReplay } from "./shell/replayFile.js";
import {
	deleteSavedGame,
	loadSavedGameState,
	saveGameState,
} from "./shell/saveFile.js";
import { App } from "./shell/screens/app.js";
import type { Platform } from "./shell/screens/platform.js";

// The CLI entry point: the terminal app (shell/screens/app.tsx) with its
// effects landing in files under ~/.emoji-rogue/ and leaving ending the
// process. The browser (web/) runs the same app with a different Platform.

const CLI_PLATFORM: Platform = {
	terminalProfile: parseTerminalProfile(process.env.TERM_PROGRAM),
	seed: parseSeedArgument(process.argv.slice(2)),
	loadSave: () => loadSavedGameState(),
	saveGame: (state) => saveGameState(state),
	deleteSave: () => deleteSavedGame(),
	saveReplay: (replay) => saveReplay(replay),
	leaveTo: "exit",
	/* src/main.tsx and dist/main.mjs both sit one folder below license.txt */
	readLicenseText: () =>
		readFileSync(new URL("../license.txt", import.meta.url), "utf8"),
	loadPlayerName: () => loadPlayerName(),
	savePlayerName: (name) => savePlayerName(name),
	loadRanking: () => loadRanking(),
	saveRanking: (ranking) => saveRanking(ranking),
};

render(<App platform={CLI_PLATFORM} />);
