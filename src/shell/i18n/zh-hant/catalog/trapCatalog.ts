import {
	ARROW_TRAP_DAMAGE_DICE,
	BEAR_TRAP_STUCK_TURNS,
	DART_TRAP_DAMAGE_DICE,
	MAX_TRAPS_PER_FLOOR,
	SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
} from "../../../../game/balance.ts";
import type { TrapKind } from "../../../../game/events.ts";

// The traps' sentences in the Traditional Chinese catalog, translated by
// Claude from the Japanese. Numbers come interpolated from balance.ts.

/** Every trap kind shares one placement rule (floor/traps.ts). */
export const TRAP_SPAWN_DESCRIPTION = `第N層以N/10的機率放置陷阱，數量為1～N/4個（最多${MAX_TRAPS_PER_FLOOR}個）。8種的機率相同`;

export const TRAP_EFFECTS: Readonly<Record<TrapKind, string>> = {
	trapdoor: "強制掉落到下一層",
	arrow: `飛來一支箭（命中率與比自己低1級的對手攻擊相同）。命中造成${ARROW_TRAP_DAMAGE_DICE.count}d${ARROW_TRAP_DAMAGE_DICE.sides}傷害，未命中時箭會掉在腳下`,
	"sleeping-gas": `沒有傷害，但會睡著${SLEEPING_GAS_TRAP_PARALYSIS_DURATION}回合無法行動`,
	bear: `沒有傷害，但在嘗試移動${BEAR_TRAP_STUCK_TURNS}次之前無法離開原地（攻擊和背包照常可用）`,
	teleport: "被傳送到本層隨機的地板上",
	dart: `飛來一支毒鏢。護甲越硬越容易躲開，命中造成${DART_TRAP_DAMAGE_DICE.count}d${DART_TRAP_DAMAGE_DICE.sides}傷害。若抵抗毒失敗，力量還會下降1（力量維持戒指可防止）`,
	rust: "沒有傷害，但裝備中的護甲會生鏽，防禦力下降1（保護護甲捲軸、防鏽戒指可防止）",
	mysterious: "只是有種奇妙的感覺，什麼也沒發生",
};
