import type { TrapKind } from "../../../game/events.ts";
import type { DungeonEvent } from "../eventGroups.ts";
import { formatEnemyName } from "./gameNames.ts";

/** The eight traps as the log and the catalog name them. */
export const TRAP_NAMES: Readonly<Record<TrapKind, string>> = {
	trapdoor: "陷坑",
	arrow: "箭矢陷阱",
	"sleeping-gas": "催眠气体陷阱",
	bear: "捕兽夹",
	teleport: "传送陷阱",
	dart: "毒镖陷阱",
	rust: "锈蚀陷阱",
	mysterious: "神秘陷阱",
};

/** Why `>`/`<` did nothing (original Rogue's d_level()/u_level() messages), by reason and direction. */
const STAIRS_REFUSAL_MESSAGES: Readonly<
	Record<
		"no-stairs" | "levitating" | "magically-blocked",
		Readonly<Record<"down" | "up", string>>
	>
> = {
	"no-stairs": { down: "这里没有向下的楼梯", up: "这里没有向上的楼梯" },
	levitating: {
		down: "正浮在空中，无法使用楼梯",
		up: "正浮在空中，无法使用楼梯",
	},
	"magically-blocked": {
		down: "去路被魔法挡住了",
		up: "去路被魔法挡住了（没有护符无法向上）",
	},
};

/** A mysterious trap's sensations — original Rogue's eleven T_MYST messages, in its order. */
const MYSTERY_MESSAGES: readonly string[] = [
	"忽然觉得自己身处另一个次元",
	"这里的光的颜色忽然变了",
	"脖子一侧感到一阵刺痛",
	"五颜六色的线条在身边旋转，然后消失了",
	"眼前闪过一道光",
	"一根尖刺擦着耳边飞过！",
	"火花在护甲上跳动",
	"忽然觉得非常口渴",
	"感觉时间忽然加快了",
	"感觉时间流逝得慢了下来",
	"背包的颜色变了！",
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
				return `踩到了${TRAP_NAMES[event.payload.kind]}，但没有射中`;
			}
			return event.payload.damage > 0
				? `踩到了${TRAP_NAMES[event.payload.kind]}，受到${event.payload.damage}点伤害`
				: `踩到了${TRAP_NAMES[event.payload.kind]}！`;
		case "trap-found":
			return `发现了${TRAP_NAMES[event.payload.kind]}`;
		case "room-lit":
			return "房间一下子亮了起来！";
		case "corridor-glowed":
			return "通道亮了一下，随即暗了下去";
		case "maniacal-laughter":
			return "读了卷轴。远处传来疯狂的笑声";
		case "scroll-turned-to-dust":
			return "想要捡起的卷轴化成了灰";
		case "magic-detected":
			return event.payload.count > 0
				? "喝了药水。感觉到这一层有魔法的气息！"
				: "喝了药水。有一瞬间感觉怪怪的，但很快就消失了";
		case "food-detected":
			return event.payload.count > 0
				? "鼻子痒痒的，闻到了食物的味道！"
				: "鼻子痒痒的";
		case "item-numbers-known":
			return "读了卷轴。知道了那件物品的数值（显示在背包里）";
		case "tingling":
			return "身体一阵发麻";
		case "life-drained":
			return `魔杖吸走了生命力，HP减少了${event.payload.lost}。这股力量袭向周围的敌人！`;
		case "enemy-drained":
			return `${formatEnemyName(event.payload.target)}被夺去生命力，倒下了！`;
		case "secret-door-found":
			return "发现了暗门！";
		case "player-stuck":
			return "仍被捕兽夹夹住";
		case "trap-mystery":
			return MYSTERY_MESSAGES[event.payload.variant] ?? "一种奇妙的感觉";
	}
};
