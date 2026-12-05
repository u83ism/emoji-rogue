import { Text } from "ink";
import type { ReactNode } from "react";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../game/initialState.ts";
import type { TerminalProfile } from "../../renderer/index.ts";
import {
	FULL_WIDTH_INPUT_WARNING,
	formatStairsHint,
	GAME_SAVED_MESSAGE,
	QUIT_CONFIRM_PROMPT,
	REST_INTERRUPTED_NOTICE,
	RUN_ENDED_PROMPT,
} from "../i18n/ja/systemMessages.ts";
import type { RankingEntry } from "../ranking/ranking.ts";
import { RankingScreen } from "../ranking/rankingScreen.tsx";
import type { Session } from "../session.ts";
import { listGameEndPages } from "./gameEnd/gameEndSteps.ts";
import { GameEndView } from "./gameEnd/gameEndView.tsx";
import { type GameNotice, GameView, type InventoryView } from "./gameView.tsx";
import { ReplayView } from "./replay/replayView.tsx";
import type { ReplayHold } from "./replay/useReplayPlayback.ts";
import type { Screen } from "./screenTypes.ts";
import { SetupScreen } from "./setupScreen.tsx";
import type { TextPages } from "./textPages/textPages.ts";
import { renderTextPage } from "./textPages/textPageView.tsx";
import { TitleScreen } from "./titleScreen.tsx";

// Picks what to draw for the current screen. The title and text screens
// take the map's footprint (160 × 24); the manual and 図鑑 opened mid-run
// are drawn in the map's place like the inventory overlay, so the status
// bar and log lines stay where they are.

const MAP_WIDTH = DUNGEON_WIDTH;
const MAP_HEIGHT = DUNGEON_HEIGHT;
const PAGE_WIDTH = MAP_WIDTH * 2;

export interface ScreenViewProps {
	readonly screen: Screen;
	readonly session: Session | undefined;
	readonly inventory: InventoryView;
	readonly hasSave: boolean;
	/** The last replay, and the playback of it on the リプレイ screen. */
	readonly replay: ReplayHold;
	readonly titleNotice: string | undefined;
	readonly showFullWidthWarning: boolean;
	/** A held rest was stopped by an enemy coming into view (restInterruption.ts). */
	readonly restInterrupted: boolean;
	readonly pages: TextPages;
	readonly ranking: readonly RankingEntry[];
	/** The run that just ended, and where it placed (useRanking). */
	readonly lastEntry: RankingEntry | undefined;
	readonly lastRank: number | undefined;
	readonly terminalProfile: TerminalProfile;
}

const collectNotices = (
	screen: Screen,
	session: Session,
	showFullWidthWarning: boolean,
	restInterrupted: boolean,
): readonly GameNotice[] => {
	const stairsHint = formatStairsHint(session.state);
	return [
		...(stairsHint === undefined
			? []
			: [{ text: stairsHint, color: "cyan" as const }]),
		...(showFullWidthWarning
			? [{ text: FULL_WIDTH_INPUT_WARNING, color: "yellow" as const }]
			: []),
		...(restInterrupted
			? [{ text: REST_INTERRUPTED_NOTICE, color: "yellow" as const }]
			: []),
		...(session.state.status === "suspended"
			? [{ text: GAME_SAVED_MESSAGE, color: "cyan" as const }]
			: []),
		...(screen.kind === "confirming-quit"
			? [{ text: QUIT_CONFIRM_PROMPT, color: "yellow" as const }]
			: []),
		...(screen.kind === "run-ended"
			? [{ text: RUN_ENDED_PROMPT, color: "cyan" as const }]
			: []),
	];
};

export const ScreenView = ({
	screen,
	session,
	inventory,
	hasSave,
	replay,
	titleNotice,
	showFullWidthWarning,
	restInterrupted,
	pages,
	ranking,
	lastEntry,
	lastRank,
	terminalProfile,
}: ScreenViewProps) => {
	const textPage = renderTextPage(
		screen,
		pages,
		{
			width: PAGE_WIDTH,
			height: MAP_HEIGHT,
			terminalProfile,
		},
		session?.state.seed,
	);
	const renderRun = (mapOverlay: ReactNode) =>
		/* a run is always set up before a run screen is entered */
		session === undefined ? (
			<Text> </Text>
		) : (
			<GameView
				state={session.state}
				inventory={inventory}
				notices={collectNotices(
					screen,
					session,
					showFullWidthWarning,
					restInterrupted,
				)}
				mapOverlay={mapOverlay}
				mapWidth={MAP_WIDTH}
				mapHeight={MAP_HEIGHT}
				terminalProfile={terminalProfile}
			/>
		);
	switch (screen.kind) {
		case "title":
			return (
				<TitleScreen
					width={PAGE_WIDTH}
					terminalProfile={terminalProfile}
					cursor={screen.cursor}
					hasSave={hasSave}
					hasReplay={replay.hasReplay}
					notice={titleNotice}
				/>
			);
		case "setup":
			return (
				<SetupScreen
					width={PAGE_WIDTH}
					height={MAP_HEIGHT}
					nameText={screen.nameText}
					seedText={screen.seedText}
					field={screen.field}
					showsSeedError={screen.showsSeedError}
				/>
			);
		case "manual":
		case "catalog-cover":
		case "catalog":
			return screen.returnTo === "playing" ? renderRun(textPage) : textPage;
		case "license":
			return textPage;
		case "game-end": {
			const endingPages = listGameEndPages(lastEntry?.outcome);
			/* a run is always set up before its ending is shown */
			return session === undefined ? (
				<Text> </Text>
			) : (
				<GameEndView
					page={endingPages[screen.page]}
					isLastPage={screen.page + 1 >= endingPages.length}
					entry={lastEntry}
					state={session.state}
					width={PAGE_WIDTH}
					height={MAP_HEIGHT}
					terminalProfile={terminalProfile}
				/>
			);
		}
		case "ranking":
			return (
				<RankingScreen
					ranking={ranking}
					highlightedRank={screen.afterRun ? lastRank : undefined}
					width={PAGE_WIDTH}
					height={MAP_HEIGHT}
				/>
			);
		case "playing":
		case "confirming-quit":
		case "run-ended":
			return renderRun(undefined);
		case "replay":
			return (
				<ReplayView
					playback={replay.playback}
					mapWidth={MAP_WIDTH}
					mapHeight={MAP_HEIGHT}
					terminalProfile={terminalProfile}
				/>
			);
	}
};
