import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../renderer/index.ts";
import type { Wording } from "../i18n/wording.ts";
import { calculateTextWidth } from "../screens/textPages/pagination.ts";
import { PLAYER_NAME_MAX_COLUMNS } from "../screens/title/setupSteps.ts";
import type { RankingEntry } from "./ranking.ts";
import { formatRankMark, toRunEndGlyph } from "./rankingGlyphs.ts";

// The ranking's lines: rank (a medal for the top three), score, name and
// how the run ended behind its emoji, the first three lined up in columns. The words are the chosen language's gameEndText.

const padEndToWidth = (text: string, width: number): string =>
	text + " ".repeat(Math.max(0, width - calculateTextWidth(text)));

const padStartToWidth = (text: string, width: number): string =>
	" ".repeat(Math.max(0, width - calculateTextWidth(text))) + text;

const RANK_COLUMNS = 2;
const SCORE_COLUMNS = 6;
const COLUMN_GAP = "  ";

/** The ranking's column headings, lined up with formatRankingLine. */
export const formatRankingHeader = (wording: Wording): string => {
	const { RANKING_HEADINGS } = wording.gameEndText;
	return [
		padStartToWidth(RANKING_HEADINGS.rank, RANK_COLUMNS),
		padStartToWidth(RANKING_HEADINGS.score, SCORE_COLUMNS),
		padEndToWidth(RANKING_HEADINGS.name, PLAYER_NAME_MAX_COLUMNS),
		/* over the text, past the emoji ahead of it */
		`   ${RANKING_HEADINGS.runEnd}`,
	].join(COLUMN_GAP);
};

/** One line of the ranking: rank, score, name and how the run ended, the first three lined up. */
export const formatRankingLine = (
	entry: RankingEntry,
	rank: number,
	wording: Wording,
	terminalProfile: TerminalProfile,
): string =>
	[
		padStartToWidth(formatRankMark(rank), RANK_COLUMNS),
		padStartToWidth(String(entry.score), SCORE_COLUMNS),
		padEndToWidth(entry.playerName, PLAYER_NAME_MAX_COLUMNS),
		`${formatGlyphForTerminal(toRunEndGlyph(entry), terminalProfile)} ${wording.gameEndText.formatRunEnd(entry)}`,
	].join(COLUMN_GAP);
