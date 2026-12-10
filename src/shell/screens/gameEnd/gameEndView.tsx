import { Box, Text } from "ink";
import type { ReactNode } from "react";
import type { GameState } from "../../../game/state.ts";
import type { TerminalProfile } from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { calculateTextWidth } from "../textPages/pagination.ts";
import type { GameEndPage } from "./gameEndSteps.ts";
import { formatCenteredRevealedText, toReveal } from "./reveal.ts";
import { SalesPage } from "./salesPage.tsx";
import {
	buildGroundRow,
	buildTombstoneRows,
	TOMBSTONE_COLUMNS,
} from "./tombstone.ts";
import { VictoryPage } from "./victoryPage.tsx";

// Draws one page of a finished run's ending (gameEndSteps.ts lists them)
// in the map's footprint, the key hint at the bottom like every other
// full screen. Each page's words come in from the top-left (reveal.ts).

export interface GameEndViewProps {
	readonly page: GameEndPage | undefined;
	readonly isLastPage: boolean;
	/** The ranking entry the run left — its score, floor and cause of death. */
	readonly entry: RankingEntry | undefined;
	readonly state: GameState;
	readonly width: number;
	readonly height: number;
	readonly terminalProfile: TerminalProfile;
	readonly wording: Wording;
	/** How far the page's words are through coming in, 0-1 (useReveal). */
	readonly revealProgress: number;
}

/**
 * The stone centered over ground as wide as the page (a tile is two columns).
 * The margin is counted here, not by Ink's centering: Ink measures each row
 * on its own, and a padded 🪦 (the vscode profile) counts three columns to
 * it but draws in two, so the 10-tile top edge would center apart from the
 * 2-tile rows below it.
 */
const Tombstone = ({
	entry,
	width,
	terminalProfile,
	wording,
	revealProgress,
}: {
	readonly entry: RankingEntry;
	readonly width: number;
	readonly terminalProfile: TerminalProfile;
	readonly wording: Wording;
	readonly revealProgress: number;
}) => (
	<Box flexDirection="column" width={width}>
		<Box
			flexDirection="column"
			paddingLeft={Math.floor((width - TOMBSTONE_COLUMNS) / 2)}
		>
			{buildTombstoneRows(
				{
					playerName: entry.playerName,
					gold: entry.score,
					epitaph: wording.gameEndText.formatRunEnd(entry),
					year: new Date(entry.endedAt).getFullYear(),
				},
				terminalProfile,
				wording,
				revealProgress,
			).map((row, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the stone's rows are fixed and never reordered
				<Text key={index}>{row}</Text>
			))}
		</Box>
		<Text>{buildGroundRow(Math.floor(width / 2))}</Text>
	</Box>
);

const QuitNotice = ({
	entry,
	wording,
	revealProgress,
}: {
	readonly entry: RankingEntry;
	readonly wording: Wording;
	readonly revealProgress: number;
}) => {
	const lines = wording.gameEndText.formatQuitNotice(entry);
	const width = Math.max(...lines.map(calculateTextWidth));
	const reveal = toReveal(revealProgress, { width, height: lines.length });
	return (
		<Box flexDirection="column" alignItems="center">
			{lines.map((line, row) => (
				<Text key={line}>
					{formatCenteredRevealedText(line, width, row, reveal)}
				</Text>
			))}
		</Box>
	);
};

const renderPage = (props: GameEndViewProps): ReactNode => {
	const { page, entry, wording, revealProgress } = props;
	if (page === undefined || entry === undefined) {
		return <Text> </Text>;
	}
	switch (page) {
		case "tombstone":
			return (
				<Tombstone
					entry={entry}
					width={props.width}
					terminalProfile={props.terminalProfile}
					wording={wording}
					revealProgress={revealProgress}
				/>
			);
		case "quit":
			return (
				<QuitNotice
					entry={entry}
					wording={wording}
					revealProgress={revealProgress}
				/>
			);
		case "victory":
			return (
				<VictoryPage
					terminalProfile={props.terminalProfile}
					wording={wording}
					revealProgress={revealProgress}
				/>
			);
		case "sales":
			return (
				<SalesPage
					state={props.state}
					score={entry.score}
					wording={wording}
					revealProgress={revealProgress}
				/>
			);
	}
};

export const GameEndView = (props: GameEndViewProps) => (
	<Box height={props.height} width={props.width} flexDirection="column">
		<Box flexGrow={1} alignItems="center" justifyContent="center">
			{renderPage(props)}
		</Box>
		<Text dimColor>
			{props.wording.systemMessages.formatSeedNotice(props.state.seed)}
		</Text>
		<Text dimColor>
			{props.isLastPage
				? props.wording.gameEndText.TO_RANKING_FOOTER
				: props.wording.gameEndText.NEXT_PAGE_FOOTER}
		</Text>
	</Box>
);
