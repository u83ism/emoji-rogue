import { UNARMORED_ARMOR_CLASS } from "../../../game/balance.ts";
import type { FoodKind, ItemKind } from "../../../game/events.ts";
import type { ItemAppearances } from "../../../game/items/appearances.ts";
import type { ItemUseEvent } from "../eventGroups.ts";
import {
	ENEMY_NAMES,
	EQUIPMENT_NAMES,
	formatItemDisplayName,
} from "./gameNames.ts";
import { formatSignedBonus } from "./inventoryText.ts";

/** What a worn ring does, said once the ring is known (a Partial map: ring-equipped never fires for a non-ring kind). */
const RING_EQUIPPED_EFFECT: Readonly<Partial<Record<ItemKind, string>>> = {
	"regeneration-ring": "HP开始慢慢恢复！",
	"sustenance-ring": "饥饿来得慢了！",
	"stealth-ring": "脚步变得悄无声息！",
	"aggravate-monster-ring": "被敌人察觉到了！",
	"protection-ring": "被守护之力包围",
	"add-strength-ring": "力量涌了上来",
	"sustain-strength-ring": "力量不容易流失了",
	"adornment-ring": "闪闪发光",
	"dexterity-ring": "手变得灵巧了",
	"increase-damage-ring": "攻击变得更有分量",
	"teleportation-ring": "身体静不下来",
	"maintain-armor-ring": "护甲不容易生锈了",
	"see-invisible-ring": "能看见隐形的东西了",
	"searching-ring": "对周围的动静更加敏锐",
};

/** Original Rogue's eat(): a fruit was yummy, a ration tasted good or awful. */
const formatTasteText = (kind: FoodKind, awful: boolean): string => {
	if (kind === "fruit") {
		return "非常好吃";
	}
	return awful ? "味道糟透了" : "很好吃";
};

/** The log line for an ItemUseEvent (eventMessages.ts's formatEvent hands these over). */
export const formatItemUseEvent = (
	event: ItemUseEvent,
	identifiedItemKinds: readonly ItemKind[],
	appearances?: ItemAppearances,
): string => {
	/* what was used, named as the player knows it — real name only once identified */
	const formatKnownItemName = (kind: ItemKind): string =>
		formatItemDisplayName(kind, identifiedItemKinds, undefined, appearances);
	switch (event.type) {
		case "player-healed":
			return event.payload.amount > 0
				? `喝了${formatKnownItemName(event.payload.by)}。HP恢复了${event.payload.amount}`
				: `喝了${formatKnownItemName(event.payload.by)}，但HP已经是满的`;
		case "item-picked-up":
			return `捡起了${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}`;
		case "inventory-full":
			return `拿不下${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}。背包已经满了`;
		case "item-dropped":
			return `把${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}放在了脚下`;
		case "weapon-equipped":
			return `装备了${EQUIPMENT_NAMES[event.payload.weaponKind]}。命中${formatSignedBonus(event.payload.hitBonus)}，伤害${formatSignedBonus(event.payload.damageBonus)}`;
		case "armor-equipped":
			return `装备了${EQUIPMENT_NAMES[event.payload.armorKind]}。防御力${UNARMORED_ARMOR_CLASS - event.payload.armorClass}`;
		case "item-unequipped":
			return `卸下了${formatKnownItemName(event.payload.kind)}`;
		case "equip-blocked-cursed":
			return `${formatKnownItemName(event.payload.kind)}被诅咒了，卸不下来！`;
		case "curse-revealed":
			return `${formatKnownItemName(event.payload.kind)}被诅咒了……卸不下来了！`;
		case "strength-restored":
			return `喝了${formatKnownItemName("restore-strength-potion")}。全身暖洋洋的（力量${event.payload.strength}）`;
		case "player-hasted":
			return `喝了${formatKnownItemName("haste-self-potion")}。身体变轻了！${event.payload.turns}回合内行动加快`;
		case "player-sees-invisible":
			return `喝了${formatKnownItemName("see-invisible-potion")}。能看见隐形的东西了`;
		case "player-fell-asleep":
			return `读了${formatKnownItemName("sleep-scroll")}。睡着了！`;
		case "monster-created":
			return event.payload.target === undefined
				? `读了${formatKnownItemName("create-monster-scroll")}。远处传来微弱的惨叫声`
				: `读了${formatKnownItemName("create-monster-scroll")}。${ENEMY_NAMES[event.payload.target]}出现了！`;
		case "hands-glowing":
			return `读了${formatKnownItemName("confuse-monster-scroll")}。双手开始发出红光`;
		case "monsters-aggravated":
			return `读了${formatKnownItemName("aggravate-monsters-scroll")}。尖锐的声音响彻四周`;
		case "player-exhausted":
			return `又喝了${formatKnownItemName("haste-self-potion")}，筋疲力尽地昏了过去！`;
		case "ring-hands-full":
			return "两只手都已经戴着戒指了";
		case "armor-already-worn":
			return "已经穿着护甲。必须先脱下来";
		case "wand-empty":
			return `挥动了${formatItemDisplayName(event.payload.kind, identifiedItemKinds, undefined, appearances)}，但什么也没发生`;
		case "scroll-wasted":
			return `读了${formatKnownItemName(event.payload.kind)}，但什么也没发生`;
		case "items-decursed":
			return `读了${formatKnownItemName("remove-curse-scroll")}。诅咒解除了，${event.payload.count}件物品可以卸下了！`;
		case "player-ate":
			/* original Rogue's eat(): how it tasted, never how much it filled */
			return `吃了${formatKnownItemName(event.payload.kind)}。${formatTasteText(event.payload.kind, event.payload.awful)}`;
		case "player-poisoned":
			return event.payload.strengthLost > 0
				? `喝下了毒药水。力量下降了${event.payload.strengthLost}`
				: "喝下了毒药水。感觉非常难受";
		case "floor-mapped":
			return "读了地图卷轴。整层的样子都清楚了！";
		case "item-kind-identified":
			/* per kind, run-wide — never as if a held item changed (2026-07-18 playtest) */
			return `弄清了哪一种是${formatKnownItemName(event.payload.kind)}。此后这一种会以真名显示`;
		case "player-strengthened":
			return `喝了${formatKnownItemName("gain-strength-potion")}。力量变成了${event.payload.strength}！`;
		case "ring-equipped": {
			const effect = RING_EQUIPPED_EFFECT[event.payload.kind];
			if (effect === undefined) {
				throw new Error(
					`unreachable: ring-equipped fired for non-ring kind ${event.payload.kind}`,
				);
			}
			/* original Rogue only says "you are now wearing" it — the effect line would give away an unknown ring */
			return identifiedItemKinds.includes(event.payload.kind)
				? `戴上了${formatKnownItemName(event.payload.kind)}。${effect}`
				: `戴上了${formatKnownItemName(event.payload.kind)}`;
		}
		case "weapon-enchanted":
			return `读了${formatKnownItemName("enchant-weapon-scroll")}。装备中的武器的${event.payload.stat === "hit" ? "命中" : "伤害"}提高了${event.payload.bonus}！`;
		case "armor-enchanted":
			return `读了${formatKnownItemName("enchant-armor-scroll")}。装备中的护甲的防御力提高了${event.payload.bonus}！`;
		case "armor-protected":
			return `读了${formatKnownItemName("protect-armor-scroll")}。装备中的护甲不会生锈了！`;
		case "player-confused":
			return `喝了${formatKnownItemName("confusion-potion")}。头晕目眩！`;
		case "player-levitated":
			return `喝了${formatKnownItemName("levitation-potion")}。身体轻飘飘地浮了起来！`;
		case "player-blinded":
			return `喝了${formatKnownItemName("blindness-potion")}。眼前一片漆黑！`;
		case "player-detected-monsters":
			return `喝了${formatKnownItemName("detect-monster-potion")}。能感觉到敌人的气息了！`;
		case "player-hallucinated":
			return `喝了${formatKnownItemName("hallucination-potion")}。景物看起来扭曲了！`;
	}
};
