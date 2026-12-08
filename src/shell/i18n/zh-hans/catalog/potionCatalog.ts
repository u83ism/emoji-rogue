import {
	BLIND_POTION_DURATION,
	CONFUSION_POTION_DURATION,
	DETECT_MONSTER_POTION_DURATION,
	EXTRA_HEALING_POTION_DICE_SIDES,
	HALLUCINATION_POTION_DURATION,
	HASTE_EXHAUSTION_TURNS_MAX,
	HASTE_POTION_TURNS_MAX,
	HASTE_POTION_TURNS_MIN,
	HEAL_POTION_DICE_SIDES,
	LEVITATION_POTION_DURATION,
	POISON_POTION_STRENGTH_LOSS_MAX,
	SEE_INVISIBLE_POTION_DURATION,
	STRENGTH_POTION_STRENGTH_GAIN,
} from "../../../../game/balance.ts";
import type { PotionKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";

// The potions in the Simplified Chinese catalog, translated by Claude from
// the Japanese — composed into ITEM_CATALOG in itemCatalog.ts.

export const POTION_CATALOG: Readonly<Record<PotionKind, ItemText>> = {
	"heal-potion": {
		catalogName: "治疗药水",
		effect: `恢复「等级」个${HEAL_POTION_DICE_SIDES}面骰的HP。超出最大HP的部分会被舍弃，但最大HP增加1`,
	},
	"poison-potion": {
		catalogName: "毒药水",
		effect: `力量下降1～${POISON_POTION_STRENGTH_LOSS_MAX}（没有伤害）。可治愈幻觉`,
	},
	"gain-strength-potion": {
		catalogName: "增力药水",
		effect: `力量提高${STRENGTH_POTION_STRENGTH_GAIN}（力量影响命中和伤害）`,
	},
	"confusion-potion": {
		catalogName: "混乱药水",
		effect: `${CONFUSION_POTION_DURATION}回合内，移动方向变得随机`,
	},
	"levitation-potion": {
		catalogName: "漂浮药水",
		effect: `${LEVITATION_POTION_DURATION}回合内不会踩到陷阱`,
	},
	"blindness-potion": {
		catalogName: "失明药水",
		effect: `约${BLIND_POTION_DURATION}回合内什么也看不见（地图上不会记录新东西）。治疗药水、强效治疗药水可治愈`,
	},
	"raise-level-potion": {
		catalogName: "升级药水",
		effect: "等级提升1（不消耗经验值）",
	},
	"detect-monster-potion": {
		catalogName: "侦测怪物药水",
		effect: `${DETECT_MONSTER_POTION_DURATION}回合内，视野外的敌人也能看见。喝了也不会知道它是什么`,
	},
	"hallucination-potion": {
		catalogName: "幻觉药水",
		effect: `${HALLUCINATION_POTION_DURATION}回合内，只有敌人的外观会被扰乱（实际的种类、强度、行动不变）`,
	},
	"restore-strength-potion": {
		catalogName: "力量恢复药水",
		effect: "把下降的力量恢复到此前的最大值（增力戒指的部分照常叠加）",
	},
	"extra-healing-potion": {
		catalogName: "强效治疗药水",
		effect: `恢复等级×1d${EXTRA_HEALING_POTION_DICE_SIDES}。超过满值时最大HP提高1（大幅超过则为2）。也能治愈失明和幻觉`,
	},
	"haste-self-potion": {
		catalogName: "加速药水",
		effect: `${HASTE_POTION_TURNS_MIN}～${HASTE_POTION_TURNS_MAX}回合内，敌人行动1次时自己可以行动2次。加速中再喝一瓶会筋疲力尽，昏迷0～${HASTE_EXHAUSTION_TURNS_MAX}回合，加速也会结束`,
	},
	"see-invisible-potion": {
		catalogName: "识破隐形药水",
		effect: `约${SEE_INVISIBLE_POTION_DURATION}回合内，能看见透明的敌人（幻影）。重复喝会延长时间`,
	},
	"magic-detection-potion": {
		catalogName: "感知魔法药水",
		effect:
			"喝下后，本层的魔法物品（药水、卷轴、戒指、魔杖、护符、带加值的武器和护甲）以及持有它们的敌人的位置，只在这一回合显示在地图上。什么都没有时只会有一瞬间的奇怪感觉。只有发现东西时才会知道它是什么",
	},
};
