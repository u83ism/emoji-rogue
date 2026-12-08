import { Text } from "ink";
import type { ReactNode } from "react";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../game/initialState.ts";
import type { TerminalProfile } from "../../renderer/index.ts";
import { EventLogOverlay } from "../eventLogOverlay.tsx";
import type { FloorArrivalFrame } from "../floorArrival.ts";
import type { Wording } from "../i18n/wording.ts";
import type { RankingEntry } from "../ranking/ranking.ts";
import { RankingScreen } from "../ranking/rankingScreen.tsx";
import type { Session } from "../session.ts";
import { listGameEndPages } from "./gameEnd/gameEndSteps.ts";
import { GameEndView } from "./gameEnd/gameEndView.tsx";
import { collectNotices } from "./gameNotices.ts";
import { GameView, type InventoryView } from "./gameView.tsx";
import { ReplayView } from "./replay/replayView.tsx";
import type { ReplayHold } from "./replay/useReplayPlayback.ts";
import type { Screen } from "./screenTypes.ts";
import type { TextPages } from "./textPages/textPages.ts";
import { renderTextPage } from "./textPages/textPageView.tsx";
import { LanguageScreen } from "./title/languageScreen.tsx";
import { SetupScreen } from "./title/setupScreen.tsx";
import { TitleScreen } from "./title/titleScreen.tsx";

// Picks what to draw for the current screen. The title and text screens take
// the map's footprint (160 × 24); mid-run, the manual, 図鑑 and log take the
// map's place like the inventory overlay, so the status bar stays put.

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
	/** The save file could not be read and was deleted — the title says so. */
	readonly saveDiscarded: boolean;
	readonly showFullWidthWarning: boolean;
	/** A held rest is stopped: an enemy in sight, or a hit (restInterruption.ts). */
	readonly restInterrupted: boolean;
	/** The arrival on a new floor while it plays (useFloorArrival). */
	readonly arrivalFrame: FloorArrivalFrame | undefined;
	readonly pages: TextPages;
	readonly ranking: readonly RankingEntry[];
	/** The run that just ended, and where it placed (useRanking). */
	readonly lastEntry: RankingEntry | undefined;
	readonly lastRank: number | undefined;
	readonly terminalProfile: TerminalProfile;
	/** The chosen language's words, handed down to every screen. */
	readonly wording: Wording;
}

export const ScreenView = ({
	screen,
	session,
	inventory,
	hasSave,
	replay,
	saveDiscarded,
	showFullWidthWarning,
	restInterrupted,
	arrivalFrame,
	pages,
	ranking,
	lastEntry,
	lastRank,
	terminalProfile,
	wording,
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
		wording,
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
					wording,
				)}
				mapOverlay={mapOverlay}
				arrivalFrame={arrivalFrame}
				mapWidth={MAP_WIDTH}
				mapHeight={MAP_HEIGHT}
				terminalProfile={terminalProfile}
				wording={wording}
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
					notice={
						saveDiscarded
							? wording.systemMessages.SAVE_DISCARDED_NOTICE
							: undefined
					}
					wording={wording}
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
					wording={wording}
				/>
			);
		case "manual":
		case "catalog-cover":
		case "catalog":
			return screen.returnTo === "playing" ? renderRun(textPage) : textPage;
		case "license":
			return textPage;
		case "log":
			return renderRun(
				session && <EventLogOverlay state={session.state} wording={wording} />,
			);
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
					wording={wording}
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
					terminalProfile={terminalProfile}
					wording={wording}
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
					wording={wording}
				/>
			);
		case "language":
			return (
				<LanguageScreen
					width={PAGE_WIDTH}
					height={MAP_HEIGHT}
					cursor={screen.cursor}
					wording={wording}
				/>
			);
	}
};
