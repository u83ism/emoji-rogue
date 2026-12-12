import { Text } from "ink";
import type { ReactNode } from "react";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../game/initialState.ts";
import { RankingScreen } from "../ranking/rankingScreen.tsx";
import type { RankingHold } from "../ranking/useRanking.ts";
import { listGameEndPages } from "./gameEnd/gameEndSteps.ts";
import { GameEndView } from "./gameEnd/gameEndView.tsx";
import { DiscoveriesOverlay } from "./playing/discoveriesOverlay.tsx";
import { EventLogOverlay } from "./playing/eventLogOverlay.tsx";
import { RunView, type RunViewProps } from "./playing/runView.tsx";
import { ReplayView } from "./replay/replayView.tsx";
import type { ReplayHold } from "./replay/useReplayPlayback.ts";
import type { TextPages } from "./textPages/textPages.ts";
import { renderTextPage } from "./textPages/textPageView.tsx";
import { LanguageScreen } from "./title/languageScreen.tsx";
import { SetupScreen } from "./title/setupScreen.tsx";
import { TitleScreen } from "./title/titleScreen.tsx";

// Picks what to draw for the current screen. The title and text screens take
// the map's footprint (160 × 24); mid-run, the manual, 図鑑, log and
// discoveries take the map's place like the inventory overlay, so the
// status bar stays put.

const MAP_WIDTH = DUNGEON_WIDTH;
const MAP_HEIGHT = DUNGEON_HEIGHT;
const PAGE_WIDTH = MAP_WIDTH * 2;

export interface ScreenViewProps extends RunViewProps {
	readonly hasSave: boolean;
	/** The last replay, and the playback of it on the リプレイ screen. */
	readonly replay: ReplayHold;
	/** The save file could not be read and was deleted — the title says so. */
	readonly saveDiscarded: boolean;
	/** How far the ending's page or the ranking is through coming in (useReveal). */
	readonly revealProgress: number;
	readonly pages: TextPages;
	/** The ranking, and the run that just ended with where it placed (useRanking). */
	readonly ranking: Pick<RankingHold, "ranking" | "lastEntry" | "lastRank">;
}

export const ScreenView = (props: ScreenViewProps) => {
	const { screen, session, hasSave, replay, saveDiscarded, revealProgress } =
		props;
	const { pages, terminalProfile, wording } = props;
	const { ranking, lastEntry, lastRank } = props.ranking;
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
	const renderRun = (mapOverlay: ReactNode) => (
		<RunView {...props} mapOverlay={mapOverlay} />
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
		case "discoveries":
			return renderRun(
				session && (
					<DiscoveriesOverlay state={session.state} wording={wording} />
				),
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
					revealProgress={revealProgress}
				/>
			);
		}
		case "ranking":
			return (
				<RankingScreen
					revealProgress={revealProgress}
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
