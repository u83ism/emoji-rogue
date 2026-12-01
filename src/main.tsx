import { render, useApp, useInput } from "ink";
import { useEffect, useState } from "react";
import { isFullWidthInput, toAction, toDirection } from "./game/keymap.js";
import type { GameState } from "./game/state.js";
import { parseTerminalProfile } from "./renderer/index.js";
import { buildCatalogSections } from "./shell/catalog/catalogEntries.js";
import { parseSeedArgument } from "./shell/cliArgs.js";
import { useInventoryInteraction } from "./shell/inventoryInteraction.js";
import { saveReplay } from "./shell/replayFile.js";
import {
	deleteSavedGame,
	loadSavedGameState,
	saveGameState,
} from "./shell/saveFile.js";
import {
	buildCatalogPages,
	findCatalogSectionStarts,
} from "./shell/screens/catalogPages.js";
import { buildManualPages } from "./shell/screens/manualPages.js";
import { advanceScreen } from "./shell/screens/screen.js";
import {
	PLAYING_SCREEN,
	type Screen,
	type ScreenEffect,
	TITLE_SCREEN,
} from "./shell/screens/screenTypes.js";
import { ScreenView } from "./shell/screens/screenView.js";
import {
	calculateFits,
	TerminalTooSmall,
	useTerminalSize,
} from "./shell/screens/terminalFit.js";
import {
	createNewSession,
	recordAction,
	type Session,
	toResumedSession,
} from "./shell/session.js";
import { SAVE_DISCARDED_NOTICE } from "./shell/systemMessages.js";

// The imperative shell: reads keys, moves between screens (title, manual,
// 図鑑 — shell/screens/), dispatches actions into the pure reducer while a
// run is on screen, and carries out the file effects. All game logic lives
// in src/game/; all human-readable wording comes from src/shell/.

// Read once at startup: the terminal, the arguments and the text pages
// don't change mid-run.
const TERMINAL_PROFILE = parseTerminalProfile(process.env.TERM_PROGRAM);
const SEED_ARGUMENT = parseSeedArgument(process.argv.slice(2));
const MANUAL_PAGES = buildManualPages();
const CATALOG_PAGES = buildCatalogPages(buildCatalogSections());
const CATALOG_SECTION_STARTS = findCatalogSectionStarts(CATALOG_PAGES);

/** `--seed=` skips the title and starts that dungeon right away (reproducing a run). */
const createInitialSession = (): Session | undefined =>
	SEED_ARGUMENT === undefined ? undefined : createNewSession(SEED_ARGUMENT);

const App = () => {
	const { exit } = useApp();
	const [session, setSession] = useState(createInitialSession);
	const [screen, setScreen] = useState<Screen>(() =>
		session === undefined ? TITLE_SCREEN : PLAYING_SCREEN,
	);
	const [boot] = useState(loadSavedGameState);
	const [savedState, setSavedState] = useState<GameState | undefined>(() =>
		boot.kind === "loaded" ? boot.state : undefined,
	);
	const [showFullWidthWarning, setShowFullWidthWarning] = useState(false);
	/* The inventory overlay's open/selected-row/pending-target state machine —
	 * display state, not part of the run (see inventoryInteraction.ts). */
	const inventory = useInventoryInteraction();
	const terminalSize = useTerminalSize();
	const fits = calculateFits(terminalSize);

	const carryOut = (effect: ScreenEffect): void => {
		switch (effect.type) {
			case "start-run":
				setSession(createNewSession(effect.seed));
				return;
			case "resume-run":
				if (savedState !== undefined) {
					deleteSavedGame();
					setSession(toResumedSession(savedState));
					setSavedState(undefined);
				}
				return;
			case "quit-run":
				setSession(
					(current) => current && recordAction(current, { type: "quit" }),
				);
				return;
			case "exit-app":
				exit();
				return;
		}
	};

	useInput((input, key) => {
		/* keys pressed blind, on the "make room" note, are not played */
		if (!fits) {
			return;
		}
		const state = session?.state;
		const isPlaying = screen.kind === "playing" && state !== undefined;
		if (isPlaying && inventory.isOpen) {
			const action = inventory.handleInput(
				input,
				key.escape,
				state.inventory,
				toDirection(input, key),
			);
			if (action !== undefined) {
				setSession((current) => current && recordAction(current, action));
			}
			return;
		}
		if (isPlaying && input === "i") {
			inventory.open();
			return;
		}
		const step = advanceScreen(screen, input, key, {
			hasSave: savedState !== undefined,
			manualPageCount: MANUAL_PAGES.length,
			catalogPageCount: CATALOG_PAGES.length,
			catalogSectionStarts: CATALOG_SECTION_STARTS,
		});
		if (step !== undefined) {
			setShowFullWidthWarning(false);
			setScreen(step.screen);
			if (step.effect !== undefined) {
				carryOut(step.effect);
			}
			return;
		}
		const action = toAction(input, key);
		if (action === undefined) {
			setShowFullWidthWarning(isFullWidthInput(input));
			return;
		}
		setShowFullWidthWarning(false);
		setSession((current) => current && recordAction(current, action));
	});

	const status = session?.state.status;
	useEffect(() => {
		if (session === undefined || status === "playing") {
			return;
		}
		if (status === "suspended") {
			/* the file must record an in-progress run, ready to resume */
			saveGameState({ ...session.state, status: "playing" });
			exit();
			return;
		}
		if (session.replay !== undefined) {
			saveReplay(session.replay);
		}
		if (status === "exited") {
			setSession(undefined);
			return;
		}
		setScreen({ kind: "run-ended" });
	}, [session, status, exit]);

	if (terminalSize !== undefined && !fits) {
		return <TerminalTooSmall size={terminalSize} />;
	}
	return (
		<ScreenView
			screen={screen}
			session={session}
			inventory={inventory}
			hasSave={savedState !== undefined}
			titleNotice={
				boot.kind === "corrupted" ? SAVE_DISCARDED_NOTICE : undefined
			}
			showFullWidthWarning={showFullWidthWarning}
			manualPages={MANUAL_PAGES}
			catalogPages={CATALOG_PAGES}
			terminalProfile={TERMINAL_PROFILE}
		/>
	);
};

render(<App />);
