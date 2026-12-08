import {
	ARMOR_CURSE_CHANCE_PERCENT,
	ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT,
	ENCHANT_ARMOR_BONUS,
	ENCHANT_WEAPON_BONUS,
	FOOD_AWFUL_CHANCE_PERCENT,
	FOOD_DROUGHT_FLOOR_LIMIT,
	FOOD_RATION_RESTORE_MAX,
	FOOD_RATION_RESTORE_MIN,
	FOUND_BONUS_ADJUSTMENT_MAX,
	FOUND_BONUS_ADJUSTMENT_MIN,
	HOLD_MONSTER_SCROLL_RANGE,
	PLAYER_MAX_FOOD,
	PLAYER_START_FOOD,
	SLEEP_SCROLL_TURNS_MAX,
	SLEEP_SCROLL_TURNS_MIN,
	WEAPON_CURSE_CHANCE_PERCENT,
	WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT,
} from "../../../../game/balance.ts";
import type { ItemKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";
import { POTION_CATALOG } from "./potionCatalog.ts";
import { RING_CATALOG } from "./ringCatalog.ts";
import { WAND_CATALOG } from "./wandCatalog.ts";

// The scroll, weapon, armor and food rows of the Simplified Chinese item
// catalog, translated by Claude from the Japanese.

export const ITEM_CATALOG: Readonly<Record<ItemKind, ItemText>> = {
	...POTION_CATALOG,
	...RING_CATALOG,
	...WAND_CATALOG,
	"teleport-scroll": {
		catalogName: "传送卷轴",
		effect: "瞬间移动到本层随机的地板上",
	},
	"mapping-scroll": {
		catalogName: "地图卷轴",
		effect: "整层的地形都变为已探索。暗门、暗道也会打开",
	},
	"identify-potion-scroll": {
		catalogName: "鉴定药水卷轴",
		effect:
			"选择一瓶持有的药水，弄清这一种的真面目（没有药水时什么也不会发生，卷轴会消失）",
	},
	"confuse-monster-scroll": {
		catalogName: "混乱卷轴",
		effect:
			"读后双手发出红光，下一次攻击（投掷、魔法飞弹也算）击中的敌人会陷入混乱。混乱的敌人5次中有4次随机移动，每次有1/20的概率恢复清醒",
	},
	"sleep-scroll": {
		catalogName: "睡眠卷轴",
		effect: `读后睡着${SLEEP_SCROLL_TURNS_MIN}～${SLEEP_SCROLL_TURNS_MAX}回合，无法行动`,
	},
	"create-monster-scroll": {
		catalogName: "召唤卷轴",
		effect: "周围8格中的某处出现1只本层的敌人（没有空位时什么也不会发生）",
	},
	"identify-scroll-scroll": {
		catalogName: "鉴定卷轴卷轴",
		effect: "读后选择一张持有的卷轴，弄清这一种的真面目（没有卷轴时白白浪费）",
	},
	"identify-ring-wand-scroll": {
		catalogName: "鉴定戒指与魔杖卷轴",
		effect:
			"读后选择一枚持有的戒指或一根魔杖，弄清这一种的真面目和该物品的数值（戒指的加值、魔杖的剩余次数）（两者都没有时白白浪费）",
	},
	"identify-weapon-scroll": {
		catalogName: "鉴定武器卷轴",
		effect:
			"读后选择一件持有的武器，弄清它的命中与伤害加值（未装备也会显示在背包里。没有武器时白白浪费）",
	},
	"identify-armor-scroll": {
		catalogName: "鉴定护甲卷轴",
		effect:
			"读后选择一件持有的护甲，弄清它的防御力（未装备也会显示在背包里。没有护甲时白白浪费）",
	},
	"food-detection-scroll": {
		catalogName: "感知食物卷轴",
		effect:
			"读后本层食物的位置只在这一回合显示在地图上（没有食物时只会鼻子痒痒）。只有有食物时才会知道它是什么",
	},
	"scare-monster-scroll": {
		catalogName: "驱怪卷轴",
		effect:
			"放在地上时，敌人无法进入那一格，也无法攻击站在上面的玩家。读了只会听到远处的笑声。捡起一次后再放下，下次捡起时会化成灰消失。读了也不会知道它是什么",
	},
	"aggravate-monsters-scroll": {
		catalogName: "警报卷轴",
		effect: "本层的敌人全部醒来",
	},
	"hold-monster-scroll": {
		catalogName: "定身卷轴",
		effect: `让周围${HOLD_MONSTER_SCROLL_RANGE}格以内醒着的敌人停在原地，直到受到攻击（没有时什么也不会发生，卷轴会消失）`,
	},
	"enchant-weapon-scroll": {
		catalogName: "强化武器卷轴",
		effect: `把装备中武器的命中加值或伤害加值之一（各半）永久提高${ENCHANT_WEAPON_BONUS}，并解除诅咒（未装备武器时什么也不会发生，卷轴会消失）`,
	},
	"enchant-armor-scroll": {
		catalogName: "强化护甲卷轴",
		effect: `把装备中护甲的防御力永久提高${ENCHANT_ARMOR_BONUS}，并解除诅咒（未装备护甲时什么也不会发生，卷轴会消失）`,
	},
	"protect-armor-scroll": {
		catalogName: "保护护甲卷轴",
		effect:
			"让装备中的护甲不会生锈（水怪的锈蚀攻击无效。未装备护甲时什么也不会发生，卷轴会消失）",
	},
	"remove-curse-scroll": {
		catalogName: "解咒卷轴",
		effect: "解除装备中所有被诅咒的武器、护甲、戒指的诅咒",
	},
	weapon: {
		catalogName: "武器",
		effect: `9种之一（见下方「武器」）。装备后，攻击伤害从徒手的1d4变为该武器的骰子。未装备的武器可以投掷。每件都有各自的命中加值和伤害加值。${WEAPON_CURSE_CHANCE_PERCENT}%被诅咒，无法卸下且命中加值低${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。${WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT}%一开始就被强化过，命中加值高${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。两者都要装备后才知道`,
	},
	armor: {
		catalogName: "护甲",
		effect: `8种之一（见下方「护甲」）。装备后获得该种类的防御力，敌人的攻击更难命中（伤害不会减少）。${ARMOR_CURSE_CHANCE_PERCENT}%被诅咒，无法卸下且防御力低${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。${ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT}%一开始就被强化过，防御力高${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。两者都要装备后才知道`,
	},
	"food-ration": {
		catalogName: "口粮",
		effect: `恢复${FOOD_RATION_RESTORE_MIN}～${FOOD_RATION_RESTORE_MAX}饱腹度（上限${PLAYER_MAX_FOOD}。开始时为${PLAYER_START_FOOD}，每回合减少1）。${FOOD_AWFUL_CHANCE_PERCENT}%的概率味道糟糕，此时经验值增加1。一开始带着1个。连续超过${FOOD_DROUGHT_FLOOR_LIMIT}层没有出现食物时，下一件物品必定是食物`,
	},
	fruit: {
		catalogName: "苹果",
		effect: `和口粮一样恢复${FOOD_RATION_RESTORE_MIN}～${FOOD_RATION_RESTORE_MAX}饱腹度。不会味道糟糕，经验值不会增加（原作的slime-mold）`,
	},
};
