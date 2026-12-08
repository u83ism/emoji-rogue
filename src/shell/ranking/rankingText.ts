import { formatRunEnd, RANKING_HEADINGS } from "../i18n/ja/gameEndText.ts";
import { PLAYER_NAME_MAX_COLUMNS } from "../screens/setupSteps.ts";
import { calculateTextWidth } from "../screens/textPages/pagination.ts";
import type { RankingEntry } from "./ranking.ts";

// The ranking's lines: rank, score, name and how the run ended, the first
// three lined up in columns. The words are in i18n/ja/gameEndText.ts.

const padEndToWidth = (text: string, width: number): string =>
	text + " ".repeat(Math.max(0, width - calculateTextWidth(text)));

const padStartToWidth = (text: string, width: number): string =>
	" ".repeat(Math.max(0, width - calculateTextWidth(text))) + text;

const RANK_COLUMNS = 2;
const SCORE_COLUMNS = 6;
const COLUMN_GAP = "  ";

/** The ranking's column headings, lined up with formatRankingLine. */
export const formatRankingHeader = (): string =>
	[
		padStartToWidth(RANKING_HEADINGS.rank, RANK_COLUMNS),
		padStartToWidth(RANKING_HEADINGS.score, SCORE_COLUMNS),
		padEndToWidth(RANKING_HEADINGS.name, PLAYER_NAME_MAX_COLUMNS),
		RANKING_HEADINGS.runEnd,
	].join(COLUMN_GAP);

/** One line of the ranking: rank, score, name and how the run ended, the first three lined up. */
export const formatRankingLine = (entry: RankingEntry, rank: number): string =>
	[
		padStartToWidth(String(rank + 1), RANK_COLUMNS),
		padStartToWidth(String(entry.score), SCORE_COLUMNS),
		padEndToWidth(entry.playerName, PLAYER_NAME_MAX_COLUMNS),
		formatRunEnd(entry),
	].join(COLUMN_GAP);
