import { Box, Text } from "ink";
import type { ReactNode } from "react";
import type { GameState } from "../../../game/state.js";
import type { TerminalProfile } from "../../../renderer/index.js";
import type { RankingEntry } from "../../ranking/ranking.js";
import { formatRunEnd } from "../../ranking/rankingText.js";
import type { GameEndPage } from "./gameEndSteps.js";
import { buildTombstoneRows } from "./tombstone.js";
import { SalesPage, VictoryPage } from "./victoryPages.js";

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

const Tombstone = ({
	entry,
	terminalProfile,
}: {
	readonly entry: RankingEntry;
	readonly terminalProfile: TerminalProfile;
}) => (
	<Box flexDirection="column">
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
				<Tombstone entry={entry} terminalProfile={props.terminalProfile} />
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
		<Text dimColor>
			{props.isLastPage ? TO_RANKING_FOOTER : NEXT_PAGE_FOOTER}
		</Text>
	</Box>
);
