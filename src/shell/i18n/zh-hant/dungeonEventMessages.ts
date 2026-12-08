import type { TrapKind } from "../../../game/events.ts";
import type { DungeonEvent } from "../eventGroups.ts";
import { formatEnemyName } from "./gameNames.ts";

/** The eight traps as the log and the catalog name them. */
export const TRAP_NAMES: Readonly<Record<TrapKind, string>> = {
	trapdoor: "陷坑",
	arrow: "箭矢陷阱",
	"sleeping-gas": "催眠氣體陷阱",
	bear: "捕獸夾",
	teleport: "傳送陷阱",
	dart: "毒鏢陷阱",
	rust: "鏽蝕陷阱",
	mysterious: "神秘陷阱",
};

/** Why `>`/`<` did nothing (original Rogue's d_level()/u_level() messages), by reason and direction. */
const STAIRS_REFUSAL_MESSAGES: Readonly<
	Record<
		"no-stairs" | "levitating" | "magically-blocked",
		Readonly<Record<"down" | "up", string>>
	>
> = {
	"no-stairs": { down: "這裡沒有向下的樓梯", up: "這裡沒有向上的樓梯" },
	levitating: {
		down: "正浮在空中，無法使用樓梯",
		up: "正浮在空中，無法使用樓梯",
	},
	"magically-blocked": {
		down: "去路被魔法擋住了",
		up: "去路被魔法擋住了（沒有護符無法向上）",
	},
};

/** A mysterious trap's sensations — original Rogue's eleven T_MYST messages, in its order. */
const MYSTERY_MESSAGES: readonly string[] = [
	"忽然覺得自己身處另一個次元",
	"這裡的光的顏色忽然變了",
	"脖子一側感到一陣刺痛",
	"五顏六色的線條在身邊旋轉，然後消失了",
	"眼前閃過一道光",
	"一根尖刺擦著耳邊飛過！",
	"火花在護甲上跳動",
	"忽然覺得非常口渴",
	"感覺時間忽然加快了",
	"感覺時間流逝得慢了下來",
	"背包的顏色變了！",
];

/** The log line for a DungeonEvent (eventMessages.ts's formatEvent hands these over). */
export const formatDungeonEvent = (event: DungeonEvent): string => {
	switch (event.type) {
		case "stairs-refused":
			return STAIRS_REFUSAL_MESSAGES[event.payload.reason][
				event.payload.direction
			];
		case "trap-triggered":
			if (
				(event.payload.kind === "dart" || event.payload.kind === "arrow") &&
				event.payload.damage === 0
			) {
				return `踩到了${TRAP_NAMES[event.payload.kind]}，但沒有射中`;
			}
			return event.payload.damage > 0
				? `踩到了${TRAP_NAMES[event.payload.kind]}，受到${event.payload.damage}點傷害`
				: `踩到了${TRAP_NAMES[event.payload.kind]}！`;
		case "trap-found":
			return `發現了${TRAP_NAMES[event.payload.kind]}`;
		case "room-lit":
			return "房間一下子亮了起來！";
		case "corridor-glowed":
			return "通道亮了一下，隨即暗了下去";
		case "maniacal-laughter":
			return "讀了捲軸。遠處傳來瘋狂的笑聲";
		case "scroll-turned-to-dust":
			return "想要撿起的捲軸化成了灰";
		case "magic-detected":
			return event.payload.count > 0
				? "喝了藥水。感覺到這一層有魔法的氣息！"
				: "喝了藥水。有一瞬間感覺怪怪的，但很快就消失了";
		case "food-detected":
			return event.payload.count > 0
				? "鼻子癢癢的，聞到了食物的味道！"
				: "鼻子癢癢的";
		case "item-numbers-known":
			return "讀了捲軸。知道了那件物品的數值（顯示在背包裡）";
		case "tingling":
			return "身體一陣發麻";
		case "life-drained":
			return `魔杖吸走了生命力，HP減少了${event.payload.lost}。這股力量襲向周圍的敵人！`;
		case "enemy-drained":
			return `${formatEnemyName(event.payload.target)}被奪去生命力，倒下了！`;
		case "secret-door-found":
			return "發現了暗門！";
		case "player-stuck":
			return "仍被捕獸夾夾住";
		case "trap-mystery":
			return MYSTERY_MESSAGES[event.payload.variant] ?? "一種奇妙的感覺";
	}
};
