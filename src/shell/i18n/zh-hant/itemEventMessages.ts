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
	"regeneration-ring": "HP開始慢慢恢復！",
	"sustenance-ring": "飢餓來得慢了！",
	"stealth-ring": "腳步變得悄無聲息！",
	"aggravate-monster-ring": "被敵人察覺到了！",
	"protection-ring": "被守護之力包圍",
	"add-strength-ring": "力量湧了上來",
	"sustain-strength-ring": "力量不容易流失了",
	"adornment-ring": "閃閃發光",
	"dexterity-ring": "手變得靈巧了",
	"increase-damage-ring": "攻擊變得更有分量",
	"teleportation-ring": "身體靜不下來",
	"maintain-armor-ring": "護甲不容易生鏽了",
	"see-invisible-ring": "能看見隱形的東西了",
	"searching-ring": "對周圍的動靜更加敏銳",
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
				? `喝了${formatKnownItemName(event.payload.by)}。HP恢復了${event.payload.amount}`
				: `喝了${formatKnownItemName(event.payload.by)}，但HP已經是滿的`;
		case "item-picked-up":
			return `撿起了${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}`;
		case "inventory-full":
			return `拿不下${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}。背包已經滿了`;
		case "item-dropped":
			return `把${formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances)}放在了腳下`;
		case "weapon-equipped":
			return `裝備了${EQUIPMENT_NAMES[event.payload.weaponKind]}。命中${formatSignedBonus(event.payload.hitBonus)}，傷害${formatSignedBonus(event.payload.damageBonus)}`;
		case "armor-equipped":
			return `裝備了${EQUIPMENT_NAMES[event.payload.armorKind]}。防禦力${UNARMORED_ARMOR_CLASS - event.payload.armorClass}`;
		case "item-unequipped":
			return `卸下了${formatKnownItemName(event.payload.kind)}`;
		case "equip-blocked-cursed":
			return `${formatKnownItemName(event.payload.kind)}被詛咒了，卸不下來！`;
		case "curse-revealed":
			return `${formatKnownItemName(event.payload.kind)}被詛咒了……卸不下來了！`;
		case "strength-restored":
			return `喝了${formatKnownItemName("restore-strength-potion")}。全身暖洋洋的（力量${event.payload.strength}）`;
		case "player-hasted":
			return `喝了${formatKnownItemName("haste-self-potion")}。身體變輕了！${event.payload.turns}回合內行動加快`;
		case "player-sees-invisible":
			return `喝了${formatKnownItemName("see-invisible-potion")}。能看見隱形的東西了`;
		case "player-fell-asleep":
			return `讀了${formatKnownItemName("sleep-scroll")}。睡著了！`;
		case "monster-created":
			return event.payload.target === undefined
				? `讀了${formatKnownItemName("create-monster-scroll")}。遠處傳來微弱的慘叫聲`
				: `讀了${formatKnownItemName("create-monster-scroll")}。${ENEMY_NAMES[event.payload.target]}出現了！`;
		case "hands-glowing":
			return `讀了${formatKnownItemName("confuse-monster-scroll")}。雙手開始發出紅光`;
		case "monsters-aggravated":
			return `讀了${formatKnownItemName("aggravate-monsters-scroll")}。尖銳的聲音響徹四周`;
		case "player-exhausted":
			return `又喝了${formatKnownItemName("haste-self-potion")}，筋疲力盡地昏了過去！`;
		case "ring-hands-full":
			return "兩隻手都已經戴著戒指了";
		case "armor-already-worn":
			return "已經穿著護甲。必須先脫下來";
		case "wand-empty":
			return `揮動了${formatItemDisplayName(event.payload.kind, identifiedItemKinds, undefined, appearances)}，但什麼也沒發生`;
		case "scroll-wasted":
			return `讀了${formatKnownItemName(event.payload.kind)}，但什麼也沒發生`;
		case "items-decursed":
			return `讀了${formatKnownItemName("remove-curse-scroll")}。詛咒解除了，${event.payload.count}件物品可以卸下了！`;
		case "player-ate":
			/* original Rogue's eat(): how it tasted, never how much it filled */
			return `吃了${formatKnownItemName(event.payload.kind)}。${formatTasteText(event.payload.kind, event.payload.awful)}`;
		case "player-poisoned":
			return event.payload.strengthLost > 0
				? `喝下了毒藥水。力量下降了${event.payload.strengthLost}`
				: "喝下了毒藥水。感覺非常難受";
		case "floor-mapped":
			return "讀了地圖捲軸。整層的樣子都清楚了！";
		case "item-kind-identified":
			/* per kind, run-wide — never as if a held item changed (2026-07-18 playtest) */
			return `弄清了哪一種是${formatKnownItemName(event.payload.kind)}。此後這一種會以真名顯示`;
		case "player-strengthened":
			return `喝了${formatKnownItemName("gain-strength-potion")}。力量變成了${event.payload.strength}！`;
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
			return `讀了${formatKnownItemName("enchant-weapon-scroll")}。裝備中的武器的${event.payload.stat === "hit" ? "命中" : "傷害"}提高了${event.payload.bonus}！`;
		case "armor-enchanted":
			return `讀了${formatKnownItemName("enchant-armor-scroll")}。裝備中的護甲的防禦力提高了${event.payload.bonus}！`;
		case "armor-protected":
			return `讀了${formatKnownItemName("protect-armor-scroll")}。裝備中的護甲不會生鏽了！`;
		case "player-confused":
			return `喝了${formatKnownItemName("confusion-potion")}。頭暈目眩！`;
		case "player-levitated":
			return `喝了${formatKnownItemName("levitation-potion")}。身體輕飄飄地浮了起來！`;
		case "player-blinded":
			return `喝了${formatKnownItemName("blindness-potion")}。眼前一片漆黑！`;
		case "player-detected-monsters":
			return `喝了${formatKnownItemName("detect-monster-potion")}。能感覺到敵人的氣息了！`;
		case "player-hallucinated":
			return `喝了${formatKnownItemName("hallucination-potion")}。景物看起來扭曲了！`;
	}
};
