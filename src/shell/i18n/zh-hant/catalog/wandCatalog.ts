import {
	LIGHT_WAND_CHARGES_MAX,
	LIGHT_WAND_CHARGES_MIN,
	MAGIC_MISSILE_DAMAGE_BONUS,
	MAGIC_MISSILE_DAMAGE_DICE,
	WAND_CHARGES_MAX,
	WAND_CHARGES_MIN,
} from "../../../../game/balance.ts";
import type { WandKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";

// The wands in the Traditional Chinese catalog, translated by Claude from
// the Japanese — composed into ITEM_CATALOG in itemCatalog.ts.

/** How many zaps a found wand holds — appended to every wand's effect. */
const WAND_CHARGES_TEXT = `可使用${WAND_CHARGES_MIN}～${WAND_CHARGES_MAX}次，用完後揮動也不會發生任何事（魔杖會留下）`;

export const WAND_CATALOG: Readonly<Record<WandKind, ItemText>> = {
	"slow-wand": {
		catalogName: "減速魔杖",
		effect: `朝選定方向揮動，讓最先擊中的敵人永久減速（每2回合只能行動1次）。若敵人處於加速狀態，則只解除加速。${WAND_CHARGES_TEXT}`,
	},
	"teleport-wand": {
		catalogName: "傳送魔杖",
		effect: `朝選定方向揮動，把最先擊中的敵人強制移到本層隨機的地板上。${WAND_CHARGES_TEXT}`,
	},
	"magic-missile-wand": {
		catalogName: "魔法飛彈魔杖",
		effect: `朝選定方向發射，對最先擊中的敵人造成${MAGIC_MISSILE_DAMAGE_DICE.count}d${MAGIC_MISSILE_DAMAGE_DICE.sides}+${MAGIC_MISSILE_DAMAGE_BONUS}（加上力量與裝備中武器的傷害加值）的必中傷害。敵人抵抗魔法成功時會消失。${WAND_CHARGES_TEXT}`,
	},
	"haste-monster-wand": {
		catalogName: "怪物加速魔杖",
		effect: `朝選定方向揮動，讓最先擊中的敵人加速（每回合行動2次）。若敵人處於減速狀態，則只解除減速。揮動了也不會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"teleport-to-wand": {
		catalogName: "牽引魔杖",
		effect: `朝選定方向揮動，把最先擊中的敵人拉到玩家在該方向的身旁（敵人會醒來並衝過來）。揮動了也不會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"nothing-wand": {
		catalogName: "無效魔杖",
		effect: `揮動也不會發生任何事（只減少使用次數）。揮動了也不會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"light-wand": {
		catalogName: "光明魔杖",
		effect: `揮動後所在的房間變亮，此後一直能看見整個房間（房間裡的敵人可能像進入房間時一樣醒來）。在通道中只會亮一下就消失。揮動後會知道它是什麼。可使用${LIGHT_WAND_CHARGES_MIN}～${LIGHT_WAND_CHARGES_MAX}次`,
	},
	"fire-wand": {
		catalogName: "火焰魔杖",
		effect: `朝選定方向放出火焰。火焰飛行6格並在牆上反彈，擊中的敵人（抵抗魔法成功則落空）受到6d6加力量加值的傷害。對龍無效。反彈的火焰也會擊中自己（可抵抗躲開，6d6）。揮動後會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"cold-wand": {
		catalogName: "寒冰魔杖",
		effect: `朝選定方向放出寒氣。飛行6格並在牆上反彈，擊中的敵人（抵抗魔法成功則落空）受到6d6加力量加值的傷害。反彈的寒氣也會擊中自己（可抵抗躲開，6d6）。揮動後會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"lightning-wand": {
		catalogName: "閃電魔杖",
		effect: `朝選定方向放出閃電。飛行6格並在牆上反彈，擊中的敵人（抵抗魔法成功則落空）受到6d6加力量加值的傷害。反彈的閃電也會擊中自己（可抵抗躲開，6d6）。揮動後會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"drain-life-wand": {
		catalogName: "吸命魔杖",
		effect: `揮動後自己失去一半HP，由同一房間（通道）的敵人平分承受（被打倒的敵人算作自己打倒的）。沒有敵人時什麼也不會發生。HP低於2時無法使用。揮動了也不會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"invisibility-wand": {
		catalogName: "隱形魔杖",
		effect: `朝選定方向揮動，讓最先擊中的敵人變透明（沒有識破隱形就看不見。不會把它弄醒）。揮動了也不會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"cancellation-wand": {
		catalogName: "消除魔杖",
		effect: `朝選定方向揮動，消除最先擊中的敵人的所有特殊能力（特殊攻擊、凝視、火焰、偽裝、透明）。不會把它弄醒。揮動了也不會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
	"polymorph-wand": {
		catalogName: "變形魔杖",
		effect: `朝選定方向揮動，把最先擊中的敵人隨機變成26種之一（以本層的強度重生，處於睡眠狀態，攜帶的物品不變）。若看見變化過程就會知道它是什麼。${WAND_CHARGES_TEXT}`,
	},
};
