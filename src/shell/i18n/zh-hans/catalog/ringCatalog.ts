import {
	RING_FOOD_USE,
	RING_REGEN_AMOUNT,
	TELEPORTATION_RING_CHANCE_DENOMINATOR,
} from "../../../../game/balance.ts";
import type { RingKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";

// The rings in the Simplified Chinese catalog, translated by Claude from
// the Japanese — composed into ITEM_CATALOG in itemCatalog.ts.

/** The value roll every valued ring shares (original Rogue's new_thing()). */
const VALUED_RING_NOTE = "数值为+1或+2，有1/3的概率为-1并且被诅咒";

export const RING_CATALOG: Readonly<Record<RingKind, ItemText>> = {
	"regeneration-ring": {
		catalogName: "再生戒指",
		effect: `装备期间每回合恢复${RING_REGEN_AMOUNT}点HP，但饱腹度每回合多减少${RING_FOOD_USE["regeneration-ring"]}（卸下后效果消失）`,
	},
	"sustenance-ring": {
		catalogName: "饱腹戒指",
		effect:
			"装备期间，每回合有50%的概率饱腹度不减少（卸下后效果消失。因饥饿昏倒期间无效）",
	},
	"stealth-ring": {
		catalogName: "潜行戒指",
		effect: `装备期间，靠近时敌人不会醒来（贪婪的兽人除外），但饱腹度每回合多减少${RING_FOOD_USE["stealth-ring"]}（卸下后效果消失）`,
	},
	"aggravate-monster-ring": {
		catalogName: "警报戒指",
		effect:
			"装备的瞬间强制唤醒本层所有敌人的「坏」戒指。必定被诅咒，解咒之前无法卸下",
	},
	"protection-ring": {
		catalogName: "守护戒指",
		effect: `装备期间，AC按其数值变好（敌人的攻击更难命中），抵抗魔法也每1点容易5%。${VALUED_RING_NOTE}。饱腹度每回合多减少1`,
	},
	"add-strength-ring": {
		catalogName: "增力戒指",
		effect: `戴上后力量按其数值提高，卸下后恢复。${VALUED_RING_NOTE}。饱腹度每回合多减少1`,
	},
	"sustain-strength-ring": {
		catalogName: "力量维持戒指",
		effect:
			"装备期间，毒药水、蝎子、箭矢陷阱都不会让力量下降。饱腹度每回合多减少1",
	},
	"adornment-ring": {
		catalogName: "装饰戒指",
		effect: "没有任何效果（原作的adornment）",
	},
	"dexterity-ring": {
		catalogName: "灵巧戒指",
		effect: `装备期间，持武器攻击时的命中按其数值提高（对徒手、投掷无效）。${VALUED_RING_NOTE}。饱腹度大约每3回合多减少1`,
	},
	"increase-damage-ring": {
		catalogName: "增伤戒指",
		effect: `装备期间，持武器攻击时的伤害按其数值提高（对徒手、投掷无效）。${VALUED_RING_NOTE}。饱腹度大约每3回合多减少1`,
	},
	"teleportation-ring": {
		catalogName: "传送戒指",
		effect: `装备期间，每回合有1/${TELEPORTATION_RING_CHANCE_DENOMINATOR}的概率被自动传送到本层某处。必定被诅咒，解咒之前无法卸下`,
	},
	"maintain-armor-ring": {
		catalogName: "防锈戒指",
		effect: "装备期间，水怪和锈蚀陷阱不会让护甲生锈。饱腹度每回合多减少1",
	},
	"searching-ring": {
		catalogName: "搜索戒指",
		effect:
			"装备期间，每回合自动搜索周围（与`s`相同）。饱腹度大约每3回合多减少1",
	},
	"see-invisible-ring": {
		catalogName: "识破隐形戒指",
		effect: "装备期间，能看见透明的敌人（幻影）。饱腹度大约每5回合多减少1",
	},
};
