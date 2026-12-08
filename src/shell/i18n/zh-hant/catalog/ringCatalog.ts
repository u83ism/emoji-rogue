import {
	RING_FOOD_USE,
	RING_REGEN_AMOUNT,
	TELEPORTATION_RING_CHANCE_DENOMINATOR,
} from "../../../../game/balance.ts";
import type { RingKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";

// The rings in the Traditional Chinese catalog, translated by Claude from
// the Japanese — composed into ITEM_CATALOG in itemCatalog.ts.

/** The value roll every valued ring shares (original Rogue's new_thing()). */
const VALUED_RING_NOTE = "數值為+1或+2，有1/3的機率為-1並且被詛咒";

export const RING_CATALOG: Readonly<Record<RingKind, ItemText>> = {
	"regeneration-ring": {
		catalogName: "再生戒指",
		effect: `裝備期間每回合恢復${RING_REGEN_AMOUNT}點HP，但飽腹度每回合多減少${RING_FOOD_USE["regeneration-ring"]}（卸下後效果消失）`,
	},
	"sustenance-ring": {
		catalogName: "飽腹戒指",
		effect:
			"裝備期間，每回合有50%的機率飽腹度不減少（卸下後效果消失。因飢餓昏倒期間無效）",
	},
	"stealth-ring": {
		catalogName: "潛行戒指",
		effect: `裝備期間，靠近時敵人不會醒來（貪婪的獸人除外），但飽腹度每回合多減少${RING_FOOD_USE["stealth-ring"]}（卸下後效果消失）`,
	},
	"aggravate-monster-ring": {
		catalogName: "警報戒指",
		effect:
			"裝備的瞬間強制喚醒本層所有敵人的「壞」戒指。必定被詛咒，解咒之前無法卸下",
	},
	"protection-ring": {
		catalogName: "守護戒指",
		effect: `裝備期間，AC按其數值變好（敵人的攻擊更難命中），抵抗魔法也每1點容易5%。${VALUED_RING_NOTE}。飽腹度每回合多減少1`,
	},
	"add-strength-ring": {
		catalogName: "增力戒指",
		effect: `戴上後力量按其數值提高，卸下後恢復。${VALUED_RING_NOTE}。飽腹度每回合多減少1`,
	},
	"sustain-strength-ring": {
		catalogName: "力量維持戒指",
		effect:
			"裝備期間，毒藥水、蠍子、毒鏢陷阱都不會讓力量下降。飽腹度每回合多減少1",
	},
	"adornment-ring": {
		catalogName: "裝飾戒指",
		effect: "沒有任何效果（原作的adornment）",
	},
	"dexterity-ring": {
		catalogName: "靈巧戒指",
		effect: `裝備期間，持武器攻擊時的命中按其數值提高（對徒手、投擲無效）。${VALUED_RING_NOTE}。飽腹度大約每3回合多減少1`,
	},
	"increase-damage-ring": {
		catalogName: "增傷戒指",
		effect: `裝備期間，持武器攻擊時的傷害按其數值提高（對徒手、投擲無效）。${VALUED_RING_NOTE}。飽腹度大約每3回合多減少1`,
	},
	"teleportation-ring": {
		catalogName: "傳送戒指",
		effect: `裝備期間，每回合有1/${TELEPORTATION_RING_CHANCE_DENOMINATOR}的機率被自動傳送到本層某處。必定被詛咒，解咒之前無法卸下`,
	},
	"maintain-armor-ring": {
		catalogName: "防鏽戒指",
		effect: "裝備期間，水怪和鏽蝕陷阱不會讓護甲生鏽。飽腹度每回合多減少1",
	},
	"searching-ring": {
		catalogName: "搜尋戒指",
		effect:
			"裝備期間，每回合自動搜尋周圍（與`s`相同）。飽腹度大約每3回合多減少1",
	},
	"see-invisible-ring": {
		catalogName: "識破隱形戒指",
		effect: "裝備期間，能看見透明的敵人（幻影）。飽腹度大約每5回合多減少1",
	},
};
