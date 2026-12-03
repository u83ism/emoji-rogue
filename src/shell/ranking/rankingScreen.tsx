import { Box, Text } from "ink";
import type { RankingEntry } from "./ranking.ts";
import { formatRankingHeader, formatRankingLine } from "./rankingText.ts";

// The ranking: the top ten finished runs, best first, the run that just
// ended marked (original Rogue's score() shows it in standout). Opened
// after every run and from the title's ランキング.

const RANKING_TITLE = "ランキング";
const EMPTY_RANKING = "まだ記録がありません";
const RANKING_FOOTER = "何かキーを押すとタイトルに戻ります";
const HIGHLIGHT_COLOR = "#ffd75f";

export interface RankingScreenProps {
	readonly ranking: readonly RankingEntry[];
	/** The place of the run that just ended — undefined when opened from the title or it did not rank. */
	readonly highlightedRank: number | undefined;
	readonly width: number;
	readonly height: number;
}

export const RankingScreen = ({
	ranking,
	highlightedRank,
	width,
	height,
}: RankingScreenProps) => (
	<Box height={height} width={width} flexDirection="column">
		<Text bold color="cyan">
			{RANKING_TITLE}
		</Text>
		<Box
			flexGrow={1}
			flexDirection="column"
			alignItems="center"
			justifyContent="center"
		>
			{ranking.length === 0 ? (
				<Text dimColor>{EMPTY_RANKING}</Text>
			) : (
				<Box flexDirection="column">
					<Text dimColor>{formatRankingHeader()}</Text>
					{ranking
						.map((entry, rank) => formatRankingLine(entry, rank))
						.map((line, rank) =>
							/* a line starts with its own rank, so it is a unique key */
							rank === highlightedRank ? (
								<Text key={line} bold color={HIGHLIGHT_COLOR}>
									{line}
								</Text>
							) : (
								<Text key={line}>{line}</Text>
							),
						)}
				</Box>
			)}
		</Box>
		<Text dimColor>{RANKING_FOOTER}</Text>
	</Box>
);
