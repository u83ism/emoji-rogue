import { useApp, useInput } from "ink";
import { useEffect, useState } from "react";
import type { Replay } from "../../game/format/replay.js";
import { isFullWidthInput, toAction, toDirection } from "../../game/keymap.js";
import type { GameState } from "../../game/state.js";
import type { TerminalProfile } from "../../renderer/index.js";
import { buildCatalogSections } from "../catalog/catalogEntries.js";
import { useInventoryInteraction } from "../inventoryInteraction.js";
import type { LoadSaveOutcome } from "../saveFile.js";
import {
	createNewSession,
	recordAction,
	type Session,
	toResumedSession,
} from "../session.js";
import { SAVE_DISCARDED_NOTICE } from "../systemMessages.js";
import { buildCatalogPages, findCatalogSectionStarts } from "./catalogPages.js";
import { buildManualPages } from "./manualPages.js";
import { advanceScreen } from "./screen.js";
import {
	PLAYING_SCREEN,
	type Screen,
	type ScreenEffect,
	TITLE_SCREEN,
} from "./screenTypes.js";
import { ScreenView } from "./screenView.js";
import {
	calculateFits,
	TerminalTooSmall,
	useTerminalSize,
} from "./terminalFit.js";

// The whole terminal app: reads keys, moves between screens (title, manual,
// 図鑑), dispatches actions into the pure reducer while a run is on screen,
// and asks the platform to carry out the effects. The CLI (src/main.tsx)
// and the browser (web/, the same Ink app in a terminal emulator) differ
// only in the Platform they pass in. All game logic lives in src/game/.

/** Where the app's effects land — the only thing the CLI and the browser do differently. */
export interface Platform {
	readonly terminalProfile: TerminalProfile;
	/** A seed that skips the title and starts that dungeon (CLI `--seed=`, browser `?seed=`). */
	readonly seed: number | undefined;
	readonly loadSave: () => LoadSaveOutcome;
	readonly saveGame: (state: GameState) => void;
	readonly deleteSave: () => void;
	readonly saveReplay: (replay: Replay) => void;
	/**
	 * What leaving (やめる, or the suspend-save on S) does: the CLI ends its
	 * process; a browser page has no process to end, so it goes back to the title.
	 */
	readonly leaveTo: "exit" | "title";
}

// The text pages don't change while the app runs.
const MANUAL_PAGES = buildManualPages();
const CATALOG_PAGES = buildCatalogPages(buildCatalogSections());
const CATALOG_SECTION_STARTS = findCatalogSectionStarts(CATALOG_PAGES);

export const App = ({ platform }: { readonly platform: Platform }) => {
	const { exit } = useApp();
	const [session, setSession] = useState<Session | undefined>(() =>
		platform.seed === undefined ? undefined : createNewSession(platform.seed),
	);
	const [screen, setScreen] = useState<Screen>(() =>
		session === undefined ? TITLE_SCREEN : PLAYING_SCREEN,
	);
	const [boot] = useState(platform.loadSave);
	const [savedState, setSavedState] = useState<GameState | undefined>(() =>
		boot.kind === "loaded" ? boot.state : undefined,
	);
	const [showFullWidthWarning, setShowFullWidthWarning] = useState(false);
	/* The inventory overlay's open/selected-row/pending-target state machine —
	 * display state, not part of the run (see inventoryInteraction.ts). */
	const inventory = useInventoryInteraction();
	const terminalSize = useTerminalSize();
	const fits = calculateFits(terminalSize);

	const leave = (): void => {
		if (platform.leaveTo === "exit") {
			exit();
			return;
		}
		setSession(undefined);
		setScreen(TITLE_SCREEN);
	};

	const carryOut = (effect: ScreenEffect): void => {
		switch (effect.type) {
			case "start-run":
				setSession(createNewSession(effect.seed));
				return;
			case "resume-run":
				if (savedState !== undefined) {
					platform.deleteSave();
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
				leave();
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
	// biome-ignore lint/correctness/useExhaustiveDependencies: leave and platform are fixed for the app's lifetime; the effect runs on run-status changes only
	useEffect(() => {
		if (session === undefined || status === "playing") {
			return;
		}
		if (status === "suspended") {
			/* the save must record an in-progress run, ready to resume */
			const resumable: GameState = { ...session.state, status: "playing" };
			platform.saveGame(resumable);
			setSavedState(resumable);
			leave();
			return;
		}
		if (session.replay !== undefined) {
			platform.saveReplay(session.replay);
		}
		if (status === "exited") {
			setSession(undefined);
			return;
		}
		setScreen({ kind: "run-ended" });
	}, [session, status]);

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
			terminalProfile={platform.terminalProfile}
		/>
	);
};
