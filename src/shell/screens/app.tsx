import { useApp, useInput } from "ink";
import { useEffect, useState } from "react";
import { isFullWidthInput, toAction, toDirection } from "../../game/keymap.js";
import type { GameState } from "../../game/state.js";
import { useInventoryInteraction } from "../inventoryInteraction.js";
import { useRanking } from "../ranking/useRanking.js";
import {
	createNewSession,
	recordAction,
	type Session,
	toResumedSession,
} from "../session.js";
import { SAVE_DISCARDED_NOTICE } from "../systemMessages.js";
import { listGameEndPages } from "./gameEnd/gameEndSteps.js";
import type { Platform } from "./platform.js";
import { advanceScreen } from "./screen.js";
import {
	PLAYING_SCREEN,
	type Screen,
	type ScreenEffect,
	TITLE_SCREEN,
} from "./screenTypes.js";
import { ScreenView } from "./screenView.js";
import { resolvePlayerName } from "./setupSteps.js";
import {
	calculateFits,
	TerminalTooSmall,
	useTerminalSize,
} from "./terminalFit.js";
import { buildTextPages } from "./textPages/textPages.js";

// The whole terminal app: reads keys, moves between screens (title, manual,
// 図鑑, license), dispatches actions into the pure reducer while a run is on screen,
// and asks the platform to carry out the effects. The CLI (src/main.tsx)
// and the browser (web/, the same Ink app in a terminal emulator) differ
// only in the Platform they pass in. All game logic lives in src/game/.

export const App = ({ platform }: { readonly platform: Platform }) => {
	const { exit } = useApp();
	const [lastPlayerName, setLastPlayerName] = useState(platform.loadPlayerName);
	const [session, setSession] = useState<Session | undefined>(() =>
		platform.seed === undefined
			? undefined
			: createNewSession(
					platform.seed,
					resolvePlayerName(lastPlayerName ?? ""),
				),
	);
	const [screen, setScreen] = useState<Screen>(() =>
		session === undefined ? TITLE_SCREEN : PLAYING_SCREEN,
	);
	const [boot] = useState(platform.loadSave);
	const [pages] = useState(() => buildTextPages(platform.readLicenseText()));
	const [savedState, setSavedState] = useState<GameState | undefined>(() =>
		boot.kind === "loaded" ? boot.state : undefined,
	);
	const [showFullWidthWarning, setShowFullWidthWarning] = useState(false);
	/* The inventory overlay's open/selected-row/pending-target state machine —
	 * display state, not part of the run (see inventoryInteraction.ts). */
	const inventory = useInventoryInteraction();
	const rankingHold = useRanking(platform);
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
				platform.savePlayerName(effect.playerName);
				setLastPlayerName(effect.playerName);
				setSession(createNewSession(effect.seed, effect.playerName));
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
			lastPlayerName,
			manualPageCount: pages.manual.length,
			catalogPageCount: pages.catalog.length,
			catalogSectionStarts: pages.catalogSectionStarts,
			licensePageCount: pages.license.length,
			gameEndPageCount: listGameEndPages(rankingHold.lastEntry?.outcome).length,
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
	// biome-ignore lint/correctness/useExhaustiveDependencies: leave, platform and rankingHold are fixed for the app's lifetime; the effect runs on run-status changes only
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
		rankingHold.recordRun(session.state);
		/* a quit has already moved on to the ranking (screen.ts) */
		if (status !== "exited") {
			setScreen({ kind: "run-ended" });
		}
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
			pages={pages}
			ranking={rankingHold.ranking}
			lastEntry={rankingHold.lastEntry}
			lastRank={rankingHold.lastRank}
			terminalProfile={platform.terminalProfile}
		/>
	);
};
