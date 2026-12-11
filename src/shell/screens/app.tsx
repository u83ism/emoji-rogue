import { useInput } from "ink";
import { useState } from "react";
import { isFullWidthInput, toCommand, toDirection } from "../../game/keymap.ts";
import { useLanguage } from "../i18n/useLanguage.ts";
import { useInventoryInteraction } from "../inventory/inventoryInteraction.ts";
import type { Platform } from "../platform/platform.ts";
import { useRanking } from "../ranking/useRanking.ts";
import { createNewSession, type Session } from "../session.ts";
import { useGameSession } from "../useGameSession.ts";
import { listGameEndPages, toRevealPlay } from "./gameEnd/gameEndSteps.ts";
import { useReveal } from "./gameEnd/useReveal.ts";
import { useFloorArrival } from "./playing/floorArrivalView.tsx";
import { useReplayPlayback } from "./replay/useReplayPlayback.ts";
import { performRunEnd } from "./runEnd.ts";
import { toScreenStep } from "./screen.ts";
import { PLAYING_SCREEN, type Screen, TITLE_SCREEN } from "./screenTypes.ts";
import { ScreenView } from "./screenView.tsx";
import {
	isTerminalLargeEnough,
	TerminalTooSmall,
	useTerminalSize,
} from "./terminalFit.tsx";
import { normalizePlayerName } from "./title/setupSteps.ts";
import { useScreenEffects } from "./useScreenEffects.ts";

// The whole terminal app: reads keys, moves between screens (title, manual,
// 図鑑, license), dispatches actions into the pure reducer while a run is on screen,
// and asks the platform to carry out the effects. The CLI (src/main.tsx)
// and the browser (web/, the same Ink app in a terminal emulator) differ
// only in the Platform they pass in. All game logic lives in src/game/.

export const App = ({ platform }: { readonly platform: Platform }) => {
	const { language, wording, pages, saveLanguage } = useLanguage(platform);
	const [lastPlayerName, setLastPlayerName] = useState(platform.loadPlayerName);
	const {
		session,
		restInterrupted,
		setSession,
		performPlayerAction,
		stairsChoice,
		handleStairsChoiceKey,
	} = useGameSession(
		() =>
			platform.seed === undefined
				? undefined
				: createNewSession(
						platform.seed,
						normalizePlayerName(
							lastPlayerName ?? "",
							wording.titleText.DEFAULT_PLAYER_NAME,
						),
					),
		/* called from a key handler, once this render has set up everything it uses */
		(run) =>
			performRunEnd(run, {
				saveGame: (saved) => {
					platform.saveGame(saved);
					setSavedRun(saved);
				},
				leave,
				saveReplay: replayHold.saveReplay,
				saveRunToRanking: rankingHold.saveRunToRanking,
				showRunEnded: () => setScreen({ kind: "run-ended" }),
			}),
	);
	const [screen, setScreen] = useState<Screen>(() =>
		session === undefined ? TITLE_SCREEN : PLAYING_SCREEN,
	);
	const [boot] = useState(platform.loadSave);
	const [savedRun, setSavedRun] = useState<Session | undefined>(() =>
		boot.kind === "loaded" ? boot.run : undefined,
	);
	const [showFullWidthWarning, setShowFullWidthWarning] = useState(false);
	/* The inventory overlay's open/selected-row/pending-target state machine —
	 * display state, not part of the run (see inventory/inventoryInteraction.ts). */
	const inventory = useInventoryInteraction();
	const rankingHold = useRanking(platform);
	const replayHold = useReplayPlayback(platform, screen.kind === "replay");
	const arrival = useFloorArrival(session?.state);
	const endingPages = listGameEndPages(rankingHold.lastEntry?.outcome);
	const reveal = useReveal(toRevealPlay(screen, endingPages));
	const terminalSize = useTerminalSize();
	const fits = isTerminalLargeEnough(terminalSize);

	const { leave, performScreenEffect } = useScreenEffects({
		platform,
		savedRun,
		setSavedRun,
		setScreen,
		setLastPlayerName,
		setSession,
		performPlayerAction,
		saveLanguage,
	});

	useInput((input, key) => {
		/* keys pressed blind, on the "make room" note, are not played */
		if (!fits) {
			return;
		}
		/* a key pressed while a page's words come in shows them all, not turns the page */
		if (reveal.progress < 1) {
			reveal.skip();
			return;
		}
		const state = session?.state;
		const isPlaying = screen.kind === "playing" && state !== undefined;
		/* a key pressed while the map is hidden ends the arrival, not played blind */
		if (isPlaying && arrival.frame !== undefined) {
			arrival.skip();
			return;
		}
		/* nothing else is taken until the staircase prompt is answered */
		if (isPlaying && stairsChoice !== undefined) {
			handleStairsChoiceKey({
				direction: toDirection(input, key),
				isReturn: key.return,
				isEscape: key.escape,
			});
			return;
		}
		if (isPlaying && inventory.isOpen) {
			const action = inventory.handleInput(
				{
					input,
					isReturn: key.return,
					isEscape: key.escape,
					isErase: key.backspace || key.delete,
					direction: toDirection(input, key),
				},
				state,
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
			defaultPlayerName: wording.titleText.DEFAULT_PLAYER_NAME,
			language,
			manualPageCount: pages.manual.length,
			catalogPageCount: pages.catalog.length,
			catalogSectionStarts: pages.catalogSectionStarts,
			licensePageCount: pages.license.length,
			gameEndPageCount: endingPages.length,
		});
		if (step !== undefined) {
			setShowFullWidthWarning(false);
			setScreen(step.screen);
			if (step.effect !== undefined) {
				performScreenEffect(step.effect);
			}
			return;
		}
		const action = toCommand(input, key);
		if (action === undefined) {
			setShowFullWidthWarning(isFullWidthInput(input));
			return;
		}
		setShowFullWidthWarning(false);
		performPlayerAction(action);
	});

	if (terminalSize !== undefined && !fits) {
		return <TerminalTooSmall size={terminalSize} wording={wording} />;
	}
	return (
		<ScreenView
			screen={screen}
			session={session}
			inventory={inventory}
			hasSave={savedRun !== undefined}
			replay={replayHold}
			saveDiscarded={boot.kind === "corrupted"}
			showFullWidthWarning={showFullWidthWarning}
			restInterrupted={restInterrupted}
			stairsChoice={stairsChoice}
			arrivalFrame={arrival.frame}
			revealProgress={reveal.progress}
			pages={pages}
			ranking={rankingHold}
			terminalProfile={platform.terminalProfile}
			wording={wording}
		/>
	);
};
