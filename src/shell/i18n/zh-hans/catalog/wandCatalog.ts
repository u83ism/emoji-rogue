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

// The wands in the Simplified Chinese catalog, translated by Claude from
// the Japanese — composed into ITEM_CATALOG in itemCatalog.ts.

/** How many zaps a found wand holds — appended to every wand's effect. */
const WAND_CHARGES_TEXT = `可使用${WAND_CHARGES_MIN}～${WAND_CHARGES_MAX}次，用完后挥动也不会发生任何事（魔杖会留下）`;

export const WAND_CATALOG: Readonly<Record<WandKind, ItemText>> = {
	"slow-wand": {
		catalogName: "减速魔杖",
		effect: `朝选定方向挥动，让最先击中的敌人永久减速（每2回合只能行动1次）。若敌人处于加速状态，则只解除加速。${WAND_CHARGES_TEXT}`,
	},
	"teleport-wand": {
		catalogName: "传送魔杖",
		effect: `朝选定方向挥动，把最先击中的敌人强制移到本层随机的地板上。${WAND_CHARGES_TEXT}`,
	},
	"magic-missile-wand": {
		catalogName: "魔法飞弹魔杖",
		effect: `朝选定方向发射，对最先击中的敌人造成${MAGIC_MISSILE_DAMAGE_DICE.count}d${MAGIC_MISSILE_DAMAGE_DICE.sides}+${MAGIC_MISSILE_DAMAGE_BONUS}（加上力量与装备中武器的伤害加值）的必中伤害。敌人抵抗魔法成功时会消失。${WAND_CHARGES_TEXT}`,
	},
	"haste-monster-wand": {
		catalogName: "怪物加速魔杖",
		effect: `朝选定方向挥动，让最先击中的敌人加速（每回合行动2次）。若敌人处于减速状态，则只解除减速。挥动了也不会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"teleport-to-wand": {
		catalogName: "牵引魔杖",
		effect: `朝选定方向挥动，把最先击中的敌人拉到玩家在该方向的身旁（敌人会醒来并冲过来）。挥动了也不会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"nothing-wand": {
		catalogName: "无效魔杖",
		effect: `挥动也不会发生任何事（只减少使用次数）。挥动了也不会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"light-wand": {
		catalogName: "光明魔杖",
		effect: `挥动后所在的房间变亮，此后一直能看见整个房间（房间里的敌人可能像进入房间时一样醒来）。在通道中只会亮一下就消失。挥动后会知道它是什么。可使用${LIGHT_WAND_CHARGES_MIN}～${LIGHT_WAND_CHARGES_MAX}次`,
	},
	"fire-wand": {
		catalogName: "火焰魔杖",
		effect: `朝选定方向放出火焰。火焰飞行6格并在墙上反弹，击中的敌人（抵抗魔法成功则落空）受到6d6加力量加值的伤害。对龙无效。反弹的火焰也会击中自己（可抵抗躲开，6d6）。挥动后会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"cold-wand": {
		catalogName: "寒冰魔杖",
		effect: `朝选定方向放出寒气。飞行6格并在墙上反弹，击中的敌人（抵抗魔法成功则落空）受到6d6加力量加值的伤害。反弹的寒气也会击中自己（可抵抗躲开，6d6）。挥动后会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"lightning-wand": {
		catalogName: "闪电魔杖",
		effect: `朝选定方向放出闪电。飞行6格并在墙上反弹，击中的敌人（抵抗魔法成功则落空）受到6d6加力量加值的伤害。反弹的闪电也会击中自己（可抵抗躲开，6d6）。挥动后会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"drain-life-wand": {
		catalogName: "吸命魔杖",
		effect: `挥动后自己失去一半HP，由同一房间（通道）的敌人平分承受（被打倒的敌人算作自己打倒的）。没有敌人时什么也不会发生。HP低于2时无法使用。挥动了也不会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"invisibility-wand": {
		catalogName: "隐形魔杖",
		effect: `朝选定方向挥动，让最先击中的敌人变透明（没有识破隐形就看不见。不会把它弄醒）。挥动了也不会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"cancellation-wand": {
		catalogName: "消除魔杖",
		effect: `朝选定方向挥动，消除最先击中的敌人的所有特殊能力（特殊攻击、凝视、火焰、伪装、透明）。不会把它弄醒。挥动了也不会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
	"polymorph-wand": {
		catalogName: "变形魔杖",
		effect: `朝选定方向挥动，把最先击中的敌人随机变成26种之一（以本层的强度重生，处于睡眠状态，携带的物品不变）。若看见变化过程就会知道它是什么。${WAND_CHARGES_TEXT}`,
	},
};
