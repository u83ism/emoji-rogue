import { useApp, useInput } from "ink";
import { useEffect, useState } from "react";
import { isFullWidthInput, toAction, toDirection } from "../../game/keymap.ts";
import { SAVE_DISCARDED_NOTICE } from "../i18n/ja/systemMessages.ts";
import { useInventoryInteraction } from "../inventory/inventoryInteraction.ts";
import { useRanking } from "../ranking/useRanking.ts";
import { createNewSession, type Session } from "../session.ts";
import { useGameSession } from "../useGameSession.ts";
import { listGameEndPages } from "./gameEnd/gameEndSteps.ts";
import type { Platform } from "./platform.ts";
import { useReplayPlayback } from "./replay/useReplayPlayback.ts";
import { toScreenStep } from "./screen.ts";
import {
	PLAYING_SCREEN,
	type Screen,
	type ScreenEffect,
	TITLE_SCREEN,
} from "./screenTypes.ts";
import { ScreenView } from "./screenView.tsx";
import { normalizePlayerName } from "./setupSteps.ts";
import {
	isTerminalLargeEnough,
	TerminalTooSmall,
	useTerminalSize,
} from "./terminalFit.tsx";
import { buildTextPages } from "./textPages/textPages.ts";

// The whole terminal app: reads keys, moves between screens (title, manual,
// 図鑑, license), dispatches actions into the pure reducer while a run is on screen,
// and asks the platform to carry out the effects. The CLI (src/main.tsx)
// and the browser (web/, the same Ink app in a terminal emulator) differ
// only in the Platform they pass in. All game logic lives in src/game/.

export const App = ({ platform }: { readonly platform: Platform }) => {
	const { exit } = useApp();
	const [lastPlayerName, setLastPlayerName] = useState(platform.loadPlayerName);
	const { session, restInterrupted, setSession, performPlayerAction } =
		useGameSession(() =>
			platform.seed === undefined
				? undefined
				: createNewSession(
						platform.seed,
						normalizePlayerName(lastPlayerName ?? ""),
					),
		);
	const [screen, setScreen] = useState<Screen>(() =>
		session === undefined ? TITLE_SCREEN : PLAYING_SCREEN,
	);
	const [boot] = useState(platform.loadSave);
	const [pages] = useState(() => buildTextPages(platform.readLicenseText()));
	const [savedRun, setSavedRun] = useState<Session | undefined>(() =>
		boot.kind === "loaded" ? boot.run : undefined,
	);
	const [showFullWidthWarning, setShowFullWidthWarning] = useState(false);
	/* The inventory overlay's open/selected-row/pending-target state machine —
	 * display state, not part of the run (see inventory/inventoryInteraction.ts). */
	const inventory = useInventoryInteraction();
	const rankingHold = useRanking(platform);
	const replayHold = useReplayPlayback(platform, screen.kind === "replay");
	const terminalSize = useTerminalSize();
	const fits = isTerminalLargeEnough(terminalSize);

	const leave = (): void => {
		if (platform.leaveTo === "exit") {
			exit();
			return;
		}
		setSession(undefined);
		setScreen(TITLE_SCREEN);
	};

	const performScreenEffect = (effect: ScreenEffect): void => {
		switch (effect.type) {
			case "start-run":
				platform.savePlayerName(effect.playerName);
				setLastPlayerName(effect.playerName);
				setSession(createNewSession(effect.seed, effect.playerName));
				return;
			case "resume-run":
				if (savedRun !== undefined) {
					platform.deleteSave();
					setSession(savedRun);
					setSavedRun(undefined);
				}
				return;
			case "quit-run":
				performPlayerAction({ type: "quit" });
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
				{
					input,
					isReturn: key.return,
					isEscape: key.escape,
					direction: toDirection(input, key),
				},
				state.inventory,
			);
			if (action !== undefined) {
				performPlayerAction(action);
			}
			return;
		}
		if (isPlaying && input === "i") {
			inventory.open();
			return;
		}
		const step = toScreenStep(screen, input, key, {
			hasSave: savedRun !== undefined,
			hasReplay: replayHold.hasReplay,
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
				performScreenEffect(step.effect);
			}
			return;
		}
		const action = toAction(input, key);
		if (action === undefined) {
			setShowFullWidthWarning(isFullWidthInput(input));
			return;
		}
		setShowFullWidthWarning(false);
		performPlayerAction(action);
	});

	const status = session?.state.status;
	// biome-ignore lint/correctness/useExhaustiveDependencies: leave, platform and rankingHold are fixed for the app's lifetime; the effect runs on run-status changes only
	useEffect(() => {
		if (session === undefined || status === "playing") {
			return;
		}
		if (status === "suspended") {
			/* the save must record an in-progress run, ready to resume */
			const resumable: Session = {
				...session,
				state: { ...session.state, status: "playing" },
			};
			platform.saveGame(resumable);
			setSavedRun(resumable);
			leave();
			return;
		}
		if (session.replay !== undefined) {
			replayHold.saveReplay(session.replay);
		}
		rankingHold.saveRunToRanking(session.state);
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
			hasSave={savedRun !== undefined}
			replay={replayHold}
			titleNotice={
				boot.kind === "corrupted" ? SAVE_DISCARDED_NOTICE : undefined
			}
			showFullWidthWarning={showFullWidthWarning}
			restInterrupted={restInterrupted}
			pages={pages}
			ranking={rankingHold.ranking}
			lastEntry={rankingHold.lastEntry}
			lastRank={rankingHold.lastRank}
			terminalProfile={platform.terminalProfile}
		/>
	);
};
