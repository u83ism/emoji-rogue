import {
	ARROW_TRAP_DAMAGE_DICE,
	BEAR_TRAP_STUCK_TURNS,
	DART_TRAP_DAMAGE_DICE,
	MAX_TRAPS_PER_FLOOR,
	SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
} from "../../../../game/balance.ts";
import type { TrapKind } from "../../../../game/events.ts";

// The traps' sentences in the Simplified Chinese catalog, translated by
// Claude from the Japanese. Numbers come interpolated from balance.ts.

/** Every trap kind shares one placement rule (floor/traps.ts). */
export const TRAP_SPAWN_DESCRIPTION = `第N层以N/10的概率放置陷阱，数量为1～N/4个（最多${MAX_TRAPS_PER_FLOOR}个）。8种的概率相同`;

export const TRAP_EFFECTS: Readonly<Record<TrapKind, string>> = {
	trapdoor: "强制掉落到下一层",
	arrow: `飞来一支箭（命中率与比自己低1级的对手攻击相同）。命中造成${ARROW_TRAP_DAMAGE_DICE.count}d${ARROW_TRAP_DAMAGE_DICE.sides}伤害，未命中时箭会掉在脚下`,
	"sleeping-gas": `没有伤害，但会睡着${SLEEPING_GAS_TRAP_PARALYSIS_DURATION}回合无法行动`,
	bear: `没有伤害，但在尝试移动${BEAR_TRAP_STUCK_TURNS}次之前无法离开原地（攻击和背包照常可用）`,
	teleport: "被传送到本层随机的地板上",
	dart: `飞来一支毒镖。护甲越硬越容易躲开，命中造成${DART_TRAP_DAMAGE_DICE.count}d${DART_TRAP_DAMAGE_DICE.sides}伤害。若抵抗毒失败，力量还会下降1（力量维持戒指可防止）`,
	rust: "没有伤害，但装备中的护甲会生锈，防御力下降1（保护护甲卷轴、防锈戒指可防止）",
	mysterious: "只是有种奇妙的感觉，什么也没发生",
};
