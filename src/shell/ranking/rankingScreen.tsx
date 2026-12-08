import { Box, Text } from "ink";
import type { Wording } from "../i18n/wording.ts";
import type { RankingEntry } from "./ranking.ts";
import { formatRankingHeader, formatRankingLine } from "./rankingText.ts";

// The ranking: the top ten finished runs, best first, the run that just
// ended marked (original Rogue's score() shows it in standout). Opened
// after every run and from the title's ランキング.

const HIGHLIGHT_COLOR = "#ffd75f";

export interface RankingScreenProps {
	readonly ranking: readonly RankingEntry[];
	/** The place of the run that just ended — undefined when opened from the title or it did not rank. */
	readonly highlightedRank: number | undefined;
	readonly width: number;
	readonly height: number;
	readonly wording: Wording;
}

export const RankingScreen = ({
	ranking,
	highlightedRank,
	width,
	height,
	wording,
}: RankingScreenProps) => (
	<Box height={height} width={width} flexDirection="column">
		<Text bold color="cyan">
			{wording.gameEndText.RANKING_TITLE}
		</Text>
		<Box
			flexGrow={1}
			flexDirection="column"
			alignItems="center"
			justifyContent="center"
		>
			{ranking.length === 0 ? (
				<Text dimColor>{wording.gameEndText.EMPTY_RANKING}</Text>
			) : (
				<Box flexDirection="column">
					<Text dimColor>{formatRankingHeader(wording)}</Text>
					{ranking
						.map((entry, rank) => formatRankingLine(entry, rank, wording))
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
		<Text dimColor>{wording.gameEndText.RANKING_FOOTER}</Text>
	</Box>
);
