import type { DeathCause, EnemyKind } from "../../../game/events.ts";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { ENEMY_NAMES } from "./gameNames.ts";

// The words of a run's end, in Simplified Chinese: how it ended (original
// Rogue's killname() and score()'s reason[]), the tombstone (rip.c), the
// win's pages (total_winner()), the quit notice and the ranking.

/** How a death by something other than an enemy is worded (killname()'s causes). */
const NON_ENEMY_DEATH_PHRASES: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "饿死了",
	trap: "死于陷阱",
	hypothermia: "冻死了",
	bolt: "死于自己弹回的魔杖光线",
};

const isNonEnemyDeathCause = (
	by: DeathCause,
): by is Exclude<DeathCause, EnemyKind> =>
	Object.hasOwn(NON_ENEMY_DEATH_PHRASES, by);

/** e.g. "被巨魔打倒", "饿死了" — undefined (an unknown cause) reads as 力竭而死. */
export const formatDeathPhrase = (by: DeathCause | undefined): string => {
	if (by === undefined) {
		return "力竭而死";
	}
	return isNonEnemyDeathCause(by)
		? NON_ENEMY_DEATH_PHRASES[by]
		: `被${ENEMY_NAMES[by]}打倒`;
};

/** e.g. "在地下12层被巨魔打倒", "在地下3层放弃了", "生还（最深地下26层）". */
export const formatRunEnd = (entry: RankingEntry): string => {
	switch (entry.outcome) {
		case "killed":
			return `在地下${entry.floor}层${formatDeathPhrase(entry.deathCause)}`;
		case "killed-with-amulet":
			return `手握护符，在地下${entry.floor}层${formatDeathPhrase(entry.deathCause)}`;
		case "quit":
			return `在地下${entry.floor}层放弃了`;
		case "won":
			return `手握护符生还（最深地下${entry.floor}层）`;
	}
};

/** A sum of gold, on the tombstone, the quit notice and the sale list's total. */
export const formatGold = (gold: number): string => `${gold} 金币`;

/** The tombstone's first words (rip.c's "REST IN PEACE"). */
export const TOMBSTONE_HEADLINE = "安息吧";

export const NEXT_PAGE_FOOTER = "按任意键继续";
export const TO_RANKING_FOOTER = "按任意键查看排行榜";

/** The page a quit run ends on, in place of the tombstone. */
export const formatQuitNotice = (entry: RankingEntry): readonly string[] => [
	`${entry.playerName}在地下${entry.floor}层放弃了冒险`,
	`所持金 ${formatGold(entry.score)}`,
];

export const VICTORY_HEADLINE = "生还！";
export const VICTORY_LINES: readonly string[] = [
	"恭喜，你回到了地面的阳光之下！",
	"",
	"你从命运的迷宫中活着归来，跻身于被选中者的行列。",
	"你回到故乡，把战利品全部高价卖出，获准加入了战士公会。",
];
export const SALES_TITLE = "带回物品的售价";
export const AMULET_NAME = "岩德的护符";
export const PURSE_LABEL = "所持金";
export const formatSalesTotal = (score: number): string =>
	`合计 ${formatGold(score)}`;

export const RANKING_TITLE = "排行榜";
export const EMPTY_RANKING = "还没有记录";
export const RANKING_FOOTER = "按任意键返回标题";

/** The ranking's column headings, in rankingText.ts's column order. */
export const RANKING_HEADINGS = {
	rank: "名",
	score: "分数",
	name: "名字",
	runEnd: "结局",
} as const;
