import type { DeathCause, EnemyKind } from "../../../game/events.ts";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { ENEMY_NAMES } from "./gameNames.ts";

// The words of a run's end, in Traditional Chinese: how it ended (original
// Rogue's killname() and score()'s reason[]), the tombstone (rip.c), the
// win's pages (total_winner()), the quit notice and the ranking.

/** How a death by something other than an enemy is worded (killname()'s causes). */
const NON_ENEMY_DEATH_PHRASES: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "餓死了",
	trap: "死於陷阱",
	hypothermia: "凍死了",
	bolt: "死於自己彈回的魔杖光線",
};

const isNonEnemyDeathCause = (
	by: DeathCause,
): by is Exclude<DeathCause, EnemyKind> =>
	Object.hasOwn(NON_ENEMY_DEATH_PHRASES, by);

/** e.g. "被巨魔打倒", "餓死了" — undefined (an unknown cause) reads as 力竭而死. */
export const formatDeathPhrase = (by: DeathCause | undefined): string => {
	if (by === undefined) {
		return "力竭而死";
	}
	return isNonEnemyDeathCause(by)
		? NON_ENEMY_DEATH_PHRASES[by]
		: `被${ENEMY_NAMES[by]}打倒`;
};

/** e.g. "在地下12層被巨魔打倒", "在地下3層放棄了", "生還（最深地下26層）". */
export const formatRunEnd = (entry: RankingEntry): string => {
	switch (entry.outcome) {
		case "killed":
			return `在地下${entry.floor}層${formatDeathPhrase(entry.deathCause)}`;
		case "killed-with-amulet":
			return `手握護符，在地下${entry.floor}層${formatDeathPhrase(entry.deathCause)}`;
		case "quit":
			return `在地下${entry.floor}層放棄了`;
		case "won":
			return `手握護符生還（最深地下${entry.floor}層）`;
	}
};

/** A sum of gold, on the tombstone, the quit notice and the sale list's total. */
export const formatGold = (gold: number): string => `${gold} 金幣`;

/** The tombstone's first words (rip.c's "REST IN PEACE"). */
export const TOMBSTONE_HEADLINE = "安息吧";

export const NEXT_PAGE_FOOTER = "按任意鍵繼續";
export const TO_RANKING_FOOTER = "按任意鍵查看排行榜";

/** The page a quit run ends on, in place of the tombstone. */
export const formatQuitNotice = (entry: RankingEntry): readonly string[] => [
	`${entry.playerName}在地下${entry.floor}層放棄了冒險`,
	`所持金 ${formatGold(entry.score)}`,
];

export const VICTORY_HEADLINE = "生還！";
export const VICTORY_LINES: readonly string[] = [
	"恭喜，你回到了地面的陽光之下！",
	"",
	"你從命運的迷宮中活著歸來，躋身於被選中者的行列。",
	"你回到故鄉，把戰利品全部高價賣出，獲准加入了戰士公會。",
];
export const SALES_TITLE = "帶回物品的售價";
export const AMULET_NAME = "岩德的護符";
export const PURSE_LABEL = "所持金";
export const formatSalesTotal = (score: number): string =>
	`合計 ${formatGold(score)}`;

export const RANKING_TITLE = "排行榜";
export const EMPTY_RANKING = "還沒有記錄";
export const RANKING_FOOTER = "按任意鍵返回標題";

/** The ranking's column headings, in rankingText.ts's column order. */
export const RANKING_HEADINGS = {
	rank: "名",
	score: "分數",
	name: "名字",
	runEnd: "結局",
} as const;
