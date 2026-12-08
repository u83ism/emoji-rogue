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

// The scroll, weapon, armor and food rows of the Traditional Chinese item
// catalog, translated by Claude from the Japanese.

export const ITEM_CATALOG: Readonly<Record<ItemKind, ItemText>> = {
	...POTION_CATALOG,
	...RING_CATALOG,
	...WAND_CATALOG,
	"teleport-scroll": {
		catalogName: "傳送捲軸",
		effect: "瞬間移動到本層隨機的地板上",
	},
	"mapping-scroll": {
		catalogName: "地圖捲軸",
		effect: "整層的地形都變為已探索。暗門、暗道也會打開",
	},
	"identify-potion-scroll": {
		catalogName: "鑑定藥水捲軸",
		effect:
			"選擇一瓶持有的藥水，弄清這一種的真面目（沒有藥水時什麼也不會發生，捲軸會消失）",
	},
	"confuse-monster-scroll": {
		catalogName: "混亂捲軸",
		effect:
			"讀後雙手發出紅光，下一次攻擊（投擲、魔法飛彈也算）擊中的敵人會陷入混亂。混亂的敵人5次中有4次隨機移動，每次有1/20的機率恢復清醒",
	},
	"sleep-scroll": {
		catalogName: "睡眠捲軸",
		effect: `讀後睡著${SLEEP_SCROLL_TURNS_MIN}～${SLEEP_SCROLL_TURNS_MAX}回合，無法行動`,
	},
	"create-monster-scroll": {
		catalogName: "召喚捲軸",
		effect: "周圍8格中的某處出現1隻本層的敵人（沒有空位時什麼也不會發生）",
	},
	"identify-scroll-scroll": {
		catalogName: "鑑定捲軸捲軸",
		effect: "讀後選擇一張持有的捲軸，弄清這一種的真面目（沒有捲軸時白白浪費）",
	},
	"identify-ring-wand-scroll": {
		catalogName: "鑑定戒指與魔杖捲軸",
		effect:
			"讀後選擇一枚持有的戒指或一根魔杖，弄清這一種的真面目和該物品的數值（戒指的加值、魔杖的剩餘次數）（兩者都沒有時白白浪費）",
	},
	"identify-weapon-scroll": {
		catalogName: "鑑定武器捲軸",
		effect:
			"讀後選擇一件持有的武器，弄清它的命中與傷害加值（未裝備也會顯示在背包裡。沒有武器時白白浪費）",
	},
	"identify-armor-scroll": {
		catalogName: "鑑定護甲捲軸",
		effect:
			"讀後選擇一件持有的護甲，弄清它的防禦力（未裝備也會顯示在背包裡。沒有護甲時白白浪費）",
	},
	"food-detection-scroll": {
		catalogName: "感知食物捲軸",
		effect:
			"讀後本層食物的位置只在這一回合顯示在地圖上（沒有食物時只會鼻子癢癢）。只有有食物時才會知道它是什麼",
	},
	"scare-monster-scroll": {
		catalogName: "驅怪捲軸",
		effect:
			"放在地上時，敵人無法進入那一格，也無法攻擊站在上面的玩家。讀了只會聽到遠處的笑聲。撿起一次後再放下，下次撿起時會化成灰消失。讀了也不會知道它是什麼",
	},
	"aggravate-monsters-scroll": {
		catalogName: "警報捲軸",
		effect: "本層的敵人全部醒來",
	},
	"hold-monster-scroll": {
		catalogName: "定身捲軸",
		effect: `讓周圍${HOLD_MONSTER_SCROLL_RANGE}格以內醒著的敵人停在原地，直到受到攻擊（沒有時什麼也不會發生，捲軸會消失）`,
	},
	"enchant-weapon-scroll": {
		catalogName: "強化武器捲軸",
		effect: `把裝備中武器的命中加值或傷害加值之一（各半）永久提高${ENCHANT_WEAPON_BONUS}，並解除詛咒（未裝備武器時什麼也不會發生，捲軸會消失）`,
	},
	"enchant-armor-scroll": {
		catalogName: "強化護甲捲軸",
		effect: `把裝備中護甲的防禦力永久提高${ENCHANT_ARMOR_BONUS}，並解除詛咒（未裝備護甲時什麼也不會發生，捲軸會消失）`,
	},
	"protect-armor-scroll": {
		catalogName: "保護護甲捲軸",
		effect:
			"讓裝備中的護甲不會生鏽（水怪的鏽蝕攻擊無效。未裝備護甲時什麼也不會發生，捲軸會消失）",
	},
	"remove-curse-scroll": {
		catalogName: "解咒捲軸",
		effect: "解除裝備中所有被詛咒的武器、護甲、戒指的詛咒",
	},
	weapon: {
		catalogName: "武器",
		effect: `9種之一（見下方「武器」）。裝備後，攻擊傷害從徒手的1d4變為該武器的骰子。未裝備的武器可以投擲。每件都有各自的命中加值和傷害加值。${WEAPON_CURSE_CHANCE_PERCENT}%被詛咒，無法卸下且命中加值低${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。${WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT}%一開始就被強化過，命中加值高${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。兩者都要裝備後才知道`,
	},
	armor: {
		catalogName: "護甲",
		effect: `8種之一（見下方「護甲」）。裝備後獲得該種類的防禦力，敵人的攻擊更難命中（傷害不會減少）。${ARMOR_CURSE_CHANCE_PERCENT}%被詛咒，無法卸下且防禦力低${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。${ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT}%一開始就被強化過，防禦力高${FOUND_BONUS_ADJUSTMENT_MIN}～${FOUND_BONUS_ADJUSTMENT_MAX}。兩者都要裝備後才知道`,
	},
	"food-ration": {
		catalogName: "口糧",
		effect: `恢復${FOOD_RATION_RESTORE_MIN}～${FOOD_RATION_RESTORE_MAX}飽腹度（上限${PLAYER_MAX_FOOD}。開始時為${PLAYER_START_FOOD}，每回合減少1）。${FOOD_AWFUL_CHANCE_PERCENT}%的機率味道糟糕，此時經驗值增加1。一開始帶著1個。連續超過${FOOD_DROUGHT_FLOOR_LIMIT}層沒有出現食物時，下一件物品必定是食物`,
	},
	fruit: {
		catalogName: "蘋果",
		effect: `和口糧一樣恢復${FOOD_RATION_RESTORE_MIN}～${FOOD_RATION_RESTORE_MAX}飽腹度。不會味道糟糕，經驗值不會增加（原作的slime-mold）`,
	},
};
