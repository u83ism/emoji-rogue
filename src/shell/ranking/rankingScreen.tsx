import { Box, Text } from "ink";
import type { TerminalProfile } from "../../renderer/index.ts";
import type { Wording } from "../i18n/wording.ts";
import {
	formatRevealedText,
	REVEALED,
	toReveal,
} from "../screens/gameEnd/reveal.ts";
import { calculateTextWidth } from "../screens/textPages/pagination.ts";
import { TITLE_MENU_GLYPHS } from "../screens/title/titleMenuGlyphs.ts";
import type { RankingEntry } from "./ranking.ts";
import { formatRankingHeader, formatRankingLine } from "./rankingText.ts";

// The ranking: the top ten finished runs, best first, the run that just
// ended marked (original Rogue's score() shows it in standout). Opened
// after every run and from the title's ランキング. Right after a run the
// list comes in from the top-left (screens/gameEnd/reveal.ts), the run's
// own line last and whole.

const HIGHLIGHT_COLOR = "#ffd75f";

export interface RankingScreenProps {
	readonly ranking: readonly RankingEntry[];
	/** The place of the run that just ended — undefined when opened from the title or it did not rank. */
	readonly highlightedRank: number | undefined;
	readonly width: number;
	readonly height: number;
	readonly terminalProfile: TerminalProfile;
	readonly wording: Wording;
	/** How far the list is through coming in, 0-1 (useReveal) — 1 when opened from the title. */
	readonly revealProgress: number;
}

export const RankingScreen = ({
	ranking,
	highlightedRank,
	width,
	height,
	terminalProfile,
	wording,
	revealProgress,
}: RankingScreenProps) => {
	const header = formatRankingHeader(wording);
	const lines = ranking.map((entry, rank) =>
		formatRankingLine(entry, rank, wording, terminalProfile),
	);
	const area = {
		width: Math.max(...[header, ...lines].map(calculateTextWidth)),
		height: lines.length + 1,
	};
	const reveal = toReveal(revealProgress, area);
	/* the run's own line waits for the sweep's last spot, then comes in whole */
	const highlightReveal = reveal(area.width, area.height)
		? REVEALED
		: () => false;
	return (
		<Box height={height} width={width} flexDirection="column">
			<Text bold color="cyan">
				{`${TITLE_MENU_GLYPHS.ranking} ${wording.gameEndText.RANKING_TITLE}`}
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
						<Text dimColor>{formatRevealedText(header, 0, 0, reveal)}</Text>
						{lines.map((line, rank) =>
							/* a line starts with its own rank, so it is a unique key */
							rank === highlightedRank ? (
								<Text key={line} bold color={HIGHLIGHT_COLOR}>
									{formatRevealedText(line, 0, rank + 1, highlightReveal)}
								</Text>
							) : (
								<Text key={line}>
									{formatRevealedText(line, 0, rank + 1, reveal)}
								</Text>
							),
						)}
					</Box>
				)}
			</Box>
			<Text dimColor>{wording.gameEndText.RANKING_FOOTER}</Text>
		</Box>
	);
};
