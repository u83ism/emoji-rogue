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

// The potions in the Traditional Chinese catalog, translated by Claude from
// the Japanese — composed into ITEM_CATALOG in itemCatalog.ts.

export const POTION_CATALOG: Readonly<Record<PotionKind, ItemText>> = {
	"heal-potion": {
		catalogName: "治療藥水",
		effect: `恢復「等級」個${HEAL_POTION_DICE_SIDES}面骰的HP。超出最大HP的部分會被捨棄，但最大HP增加1`,
	},
	"poison-potion": {
		catalogName: "毒藥水",
		effect: `力量下降1～${POISON_POTION_STRENGTH_LOSS_MAX}（沒有傷害）。可治癒幻覺`,
	},
	"gain-strength-potion": {
		catalogName: "增力藥水",
		effect: `力量提高${STRENGTH_POTION_STRENGTH_GAIN}（力量影響命中和傷害）`,
	},
	"confusion-potion": {
		catalogName: "混亂藥水",
		effect: `${CONFUSION_POTION_DURATION}回合內，移動方向變得隨機`,
	},
	"levitation-potion": {
		catalogName: "漂浮藥水",
		effect: `${LEVITATION_POTION_DURATION}回合內不會踩到陷阱`,
	},
	"blindness-potion": {
		catalogName: "失明藥水",
		effect: `約${BLIND_POTION_DURATION}回合內什麼也看不見（地圖上不會記錄新東西）。治療藥水、強效治療藥水可治癒`,
	},
	"raise-level-potion": {
		catalogName: "升級藥水",
		effect: "等級提升1（不消耗經驗值）",
	},
	"detect-monster-potion": {
		catalogName: "偵測怪物藥水",
		effect: `${DETECT_MONSTER_POTION_DURATION}回合內，視野外的敵人也能看見。喝了也不會知道它是什麼`,
	},
	"hallucination-potion": {
		catalogName: "幻覺藥水",
		effect: `${HALLUCINATION_POTION_DURATION}回合內，只有敵人的外觀會被擾亂（實際的種類、強度、行動不變）`,
	},
	"restore-strength-potion": {
		catalogName: "力量恢復藥水",
		effect: "把下降的力量恢復到此前的最大值（增力戒指的部分照常疊加）",
	},
	"extra-healing-potion": {
		catalogName: "強效治療藥水",
		effect: `恢復等級×1d${EXTRA_HEALING_POTION_DICE_SIDES}。超過滿值時最大HP提高1（大幅超過則為2）。也能治癒失明和幻覺`,
	},
	"haste-self-potion": {
		catalogName: "加速藥水",
		effect: `${HASTE_POTION_TURNS_MIN}～${HASTE_POTION_TURNS_MAX}回合內，敵人行動1次時自己可以行動2次。加速中再喝一瓶會筋疲力盡，昏迷0～${HASTE_EXHAUSTION_TURNS_MAX}回合，加速也會結束`,
	},
	"see-invisible-potion": {
		catalogName: "識破隱形藥水",
		effect: `約${SEE_INVISIBLE_POTION_DURATION}回合內，能看見透明的敵人（幻影）。重複喝會延長時間`,
	},
	"magic-detection-potion": {
		catalogName: "感知魔法藥水",
		effect:
			"喝下後，本層的魔法物品（藥水、捲軸、戒指、魔杖、護符、帶加值的武器和護甲）以及持有它們的敵人的位置，只在這一回合顯示在地圖上。什麼都沒有時只會有一瞬間的奇怪感覺。只有發現東西時才會知道它是什麼",
	},
};
