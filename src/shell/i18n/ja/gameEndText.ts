import type { DeathCause, EnemyKind } from "../../../game/events.ts";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { ENEMY_NAMES } from "./gameNames.ts";

// The words of a run's end: how it ended (original Rogue's killname() and
// score()'s reason[]), the tombstone (rip.c), the win's pages
// (total_winner()), the quit notice and the ranking.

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

/** A sum of gold, on the tombstone, the quit notice and the sale list's total. */
export const formatGold = (gold: number): string => `${gold} ゴールド`;

/** The tombstone's first words (rip.c's "REST IN PEACE"). */
export const TOMBSTONE_HEADLINE = "安らかに眠れ";

export const NEXT_PAGE_FOOTER = "何かキーを押すと次へ";
export const TO_RANKING_FOOTER = "何かキーを押すとランキングへ";

/** The page a quit run ends on, in place of the tombstone. */
export const formatQuitNotice = (entry: RankingEntry): readonly string[] => [
	`${entry.playerName}は、B${entry.floor}Fで冒険をやめた`,
	`所持金 ${formatGold(entry.score)}`,
];

export const VICTORY_HEADLINE = "生還!";
export const VICTORY_LINES: readonly string[] = [
	"おめでとう、地上の光のもとへたどり着いた!",
	"",
	"運命の迷宮から生きて帰った、選ばれし者たちの仲間入りを果たした。",
	"故郷へ戻って戦利品をすべて高値で売り払い、戦士ギルドへの入会を許された。",
];
export const SALES_TITLE = "持ち帰った品の売値";
export const AMULET_NAME = "イェンダーの魔除け";
export const PURSE_LABEL = "所持金";
export const formatSalesTotal = (score: number): string =>
	`合計 ${formatGold(score)}`;

export const RANKING_TITLE = "ランキング";
export const EMPTY_RANKING = "まだ記録がありません";
export const RANKING_FOOTER = "何かキーを押すとタイトルに戻ります";

/** The ranking's column headings, in rankingText.ts's column order. */
export const RANKING_HEADINGS = {
	rank: "位",
	score: "スコア",
	name: "名前",
	runEnd: "終わり方",
} as const;
