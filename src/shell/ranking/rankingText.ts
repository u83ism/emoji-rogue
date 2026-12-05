import type { DeathCause, EnemyKind } from "../../game/events.ts";
import { ENEMY_NAMES } from "../i18n/ja/gameNames.ts";
import { PLAYER_NAME_MAX_COLUMNS } from "../screens/setupSteps.ts";
import { calculateTextWidth } from "../screens/textPages/pagination.ts";
import type { RankingEntry } from "./ranking.ts";

// The words for how a run ended — one line of the ranking, and the cause
// written on the tombstone. original Rogue's killname() and score()'s
// reason[], in Japanese.

/** How a death by something other than an enemy is worded (killname()'s lowercase codes). */
const NON_ENEMY_DEATH_PHRASES: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "飢え死にした",
	trap: "罠で死んだ",
	hypothermia: "凍え死んだ",
	bolt: "跳ね返った自分の杖の光線で死んだ",
};

const isNonEnemyDeathCause = (
	by: DeathCause,
): by is Exclude<DeathCause, EnemyKind> =>
	Object.hasOwn(NON_ENEMY_DEATH_PHRASES, by);

/** e.g. "トロルに倒された", "飢え死にした" — undefined (an unknown cause) reads as 力尽きた. */
export const formatDeathPhrase = (by: DeathCause | undefined): string => {
	if (by === undefined) {
		return "力尽きた";
	}
	return isNonEnemyDeathCause(by)
		? NON_ENEMY_DEATH_PHRASES[by]
		: `${ENEMY_NAMES[by]}に倒された`;
};

/** e.g. "B12Fでトロルに倒された", "B3Fでやめた", "生還した(最深B26F)". */
export const formatRunEnd = (entry: RankingEntry): string => {
	switch (entry.outcome) {
		case "killed":
			return `B${entry.floor}Fで${formatDeathPhrase(entry.deathCause)}`;
		case "killed-with-amulet":
			return `魔除けを手に、B${entry.floor}Fで${formatDeathPhrase(entry.deathCause)}`;
		case "quit":
			return `B${entry.floor}Fでやめた`;
		case "won":
			return `魔除けを手に生還した(最深B${entry.floor}F)`;
	}
};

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
		padStartToWidth("位", RANK_COLUMNS),
		padStartToWidth("スコア", SCORE_COLUMNS),
		padEndToWidth("名前", PLAYER_NAME_MAX_COLUMNS),
		"終わり方",
	].join(COLUMN_GAP);

/** One line of the ranking: rank, score, name and how the run ended, the first three lined up. */
export const formatRankingLine = (entry: RankingEntry, rank: number): string =>
	[
		padStartToWidth(String(rank + 1), RANK_COLUMNS),
		padStartToWidth(String(entry.score), SCORE_COLUMNS),
		padEndToWidth(entry.playerName, PLAYER_NAME_MAX_COLUMNS),
		formatRunEnd(entry),
	].join(COLUMN_GAP);
