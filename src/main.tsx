import { render } from "ink";
import { parseTerminalProfile } from "./renderer/index.js";
import { parseSeedArgument } from "./shell/cliArgs.js";
import { saveReplay } from "./shell/replayFile.js";
import {
	deleteSavedGame,
	loadSavedGameState,
	saveGameState,
} from "./shell/saveFile.js";
import { App, type Platform } from "./shell/screens/app.js";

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
};

render(<App platform={CLI_PLATFORM} />);
