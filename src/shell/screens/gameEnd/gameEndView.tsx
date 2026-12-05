import { Box, Text } from "ink";
import type { ReactNode } from "react";
import type { GameState } from "../../../game/state.ts";
import type { TerminalProfile } from "../../../renderer/index.ts";
import { formatSeedNotice } from "../../i18n/ja/systemMessages.ts";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { formatRunEnd } from "../../ranking/rankingText.ts";
import type { GameEndPage } from "./gameEndSteps.ts";
import {
	buildGroundRow,
	buildTombstoneRows,
	TOMBSTONE_COLUMNS,
} from "./tombstone.ts";
import { SalesPage, VictoryPage } from "./victoryPages.tsx";

// Draws one page of a finished run's ending (gameEndSteps.ts lists them)
// in the map's footprint, the key hint at the bottom like every other
// full screen.

const NEXT_PAGE_FOOTER = "何かキーを押すと次へ";
const TO_RANKING_FOOTER = "何かキーを押すとランキングへ";

export interface GameEndViewProps {
	readonly page: GameEndPage | undefined;
	readonly isLastPage: boolean;
	/** The ranking entry the run left — its score, floor and cause of death. */
	readonly entry: RankingEntry | undefined;
	readonly state: GameState;
	readonly width: number;
	readonly height: number;
	readonly terminalProfile: TerminalProfile;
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
}: {
	readonly entry: RankingEntry;
	readonly width: number;
	readonly terminalProfile: TerminalProfile;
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
					epitaph: formatRunEnd(entry),
					year: new Date(entry.endedAt).getFullYear(),
				},
				terminalProfile,
			).map((row, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the stone's rows are fixed and never reordered
				<Text key={index}>{row}</Text>
			))}
		</Box>
		<Text>{buildGroundRow(Math.floor(width / 2))}</Text>
	</Box>
);

const QuitNotice = ({ entry }: { readonly entry: RankingEntry }) => (
	<Box flexDirection="column" alignItems="center">
		<Text>{`${entry.playerName}は、B${entry.floor}Fで冒険をやめた`}</Text>
		<Text>{`所持金 ${entry.score} ゴールド`}</Text>
	</Box>
);

const renderPage = (props: GameEndViewProps): ReactNode => {
	const { page, entry } = props;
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
				/>
			);
		case "quit":
			return <QuitNotice entry={entry} />;
		case "victory":
			return <VictoryPage terminalProfile={props.terminalProfile} />;
		case "sales":
			return <SalesPage state={props.state} score={entry.score} />;
	}
};

export const GameEndView = (props: GameEndViewProps) => (
	<Box height={props.height} width={props.width} flexDirection="column">
		<Box flexGrow={1} alignItems="center" justifyContent="center">
			{renderPage(props)}
		</Box>
		<Text dimColor>{formatSeedNotice(props.state.seed)}</Text>
		<Text dimColor>
			{props.isLastPage ? TO_RANKING_FOOTER : NEXT_PAGE_FOOTER}
		</Text>
	</Box>
);
