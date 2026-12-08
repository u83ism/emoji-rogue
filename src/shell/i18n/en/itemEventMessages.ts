import { UNARMORED_ARMOR_CLASS } from "../../../game/balance.ts";
import type { FoodKind, ItemKind } from "../../../game/events.ts";
import type { ItemAppearances } from "../../../game/items/appearances.ts";
import type { ItemUseEvent } from "../eventGroups.ts";
import {
	capitalize,
	ENEMY_NAMES,
	EQUIPMENT_NAMES,
	formatItemDisplayName,
	formatWithArticle,
} from "./gameNames.ts";
import { formatSignedBonus } from "./inventoryText.ts";

/** What a worn ring does, said once the ring is known (a Partial map: ring-equipped never fires for a non-ring kind). */
const RING_EQUIPPED_EFFECT: Readonly<Partial<Record<ItemKind, string>>> = {
	"regeneration-ring": "You begin to heal faster!",
	"sustenance-ring": "You feel less hungry!",
	"stealth-ring": "Your steps grow quiet!",
	"aggravate-monster-ring": "You feel the monsters notice you!",
	"protection-ring": "You feel protected",
	"add-strength-ring": "You feel stronger",
	"sustain-strength-ring": "Your strength feels steady",
	"adornment-ring": "It sparkles prettily",
	"dexterity-ring": "Your hands feel nimble",
	"increase-damage-ring": "Your blows feel heavier",
	"teleportation-ring": "You feel restless",
	"maintain-armor-ring": "Your armor feels safe from rust",
	"see-invisible-ring": "You can see invisible things",
	"searching-ring": "You feel more aware of your surroundings",
};

/** Original Rogue's eat(): "my, that was a yummy <fruit>", or a ration's "yum, that tasted good" / "yuk, this food tastes awful". */
const formatTasteText = (kind: FoodKind, awful: boolean): string => {
	if (kind === "fruit") {
		return "My, that was a yummy apple";
	}
	return awful ? "Yuk, this food tastes awful" : "Yum, that tasted good";
};

/** The log line for an ItemUseEvent (eventMessages.ts's formatEvent hands these over). */
export const formatItemUseEvent = (
	event: ItemUseEvent,
	identifiedItemKinds: readonly ItemKind[],
	appearances?: ItemAppearances,
): string => {
	/* what was used, named as the player knows it — real name only once identified */
	const formatKnownItem = (kind: ItemKind): string =>
		formatWithArticle(
			formatItemDisplayName(kind, identifiedItemKinds, undefined, appearances),
		);
	const formatPayloadItem = (payload: {
		readonly kind: ItemKind;
		readonly variant?: Parameters<typeof formatItemDisplayName>[2];
	}): string =>
		formatWithArticle(
			formatItemDisplayName(
				payload.kind,
				identifiedItemKinds,
				payload.variant,
				appearances,
			),
		);
	switch (event.type) {
		case "player-healed":
			return event.payload.amount > 0
				? `You drink ${formatKnownItem(event.payload.by)}. You begin to feel better (+${event.payload.amount} HP)`
				: `You drink ${formatKnownItem(event.payload.by)}, but your HP is already full`;
		case "item-picked-up":
			return `You now have ${formatPayloadItem(event.payload)}`;
		case "inventory-full":
			return `There's no room in your pack for ${formatPayloadItem(event.payload)}`;
		case "item-dropped":
			return `Dropped ${formatPayloadItem(event.payload)}`;
		case "weapon-equipped":
			return `You are now wielding ${formatWithArticle(EQUIPMENT_NAMES[event.payload.weaponKind])} (hit ${formatSignedBonus(event.payload.hitBonus)}, damage ${formatSignedBonus(event.payload.damageBonus)})`;
		case "armor-equipped":
			return `You are now wearing ${EQUIPMENT_NAMES[event.payload.armorKind]} (armor ${UNARMORED_ARMOR_CLASS - event.payload.armorClass})`;
		case "item-unequipped":
			return `You take off ${formatKnownItem(event.payload.kind)}`;
		case "equip-blocked-cursed":
			return `You can't. ${capitalize(formatKnownItem(event.payload.kind))} appears to be cursed`;
		case "curse-revealed":
			return `${capitalize(formatKnownItem(event.payload.kind))} is cursed... you can't take it off!`;
		case "strength-restored":
			return `You drink ${formatKnownItem("restore-strength-potion")}. Hey, this tastes great. It makes you feel warm all over (strength ${event.payload.strength})`;
		case "player-hasted":
			return `You drink ${formatKnownItem("haste-self-potion")}. You feel yourself moving much faster (${event.payload.turns} turns)`;
		case "player-sees-invisible":
			return `You drink ${formatKnownItem("see-invisible-potion")}. You can see invisible things`;
		case "player-fell-asleep":
			return `You read ${formatKnownItem("sleep-scroll")}. You fall asleep`;
		case "monster-created":
			return event.payload.target === undefined
				? `You read ${formatKnownItem("create-monster-scroll")}. You hear a faint cry of anguish in the distance`
				: `You read ${formatKnownItem("create-monster-scroll")}. ${capitalize(formatWithArticle(ENEMY_NAMES[event.payload.target]))} appears!`;
		case "hands-glowing":
			return `You read ${formatKnownItem("confuse-monster-scroll")}. Your hands begin to glow red`;
		case "monsters-aggravated":
			return `You read ${formatKnownItem("aggravate-monsters-scroll")}. You hear a high pitched humming noise`;
		case "player-exhausted":
			return `You drink ${formatKnownItem("haste-self-potion")} again. You faint from exhaustion!`;
		case "ring-hands-full":
			return "You already have a ring on each hand";
		case "armor-already-worn":
			return "You are already wearing some. You'll have to take it off first";
		case "wand-empty":
			return `You zap ${formatKnownItem(event.payload.kind)}, but nothing happens`;
		case "scroll-wasted":
			return `You read ${formatKnownItem(event.payload.kind)}, but nothing happens`;
		case "items-decursed":
			return `You read ${formatKnownItem("remove-curse-scroll")}. You feel as if somebody is watching over you (${event.payload.count} uncursed)`;
		case "player-ate":
			/* original Rogue's eat(): how it tasted, never how much it filled */
			return `You eat ${formatKnownItem(event.payload.kind)}. ${formatTasteText(event.payload.kind, event.payload.awful)}`;
		case "player-poisoned":
			return event.payload.strengthLost > 0
				? `You drink a potion of poison. You feel very sick now (strength -${event.payload.strengthLost})`
				: "You drink a potion of poison. You feel momentarily sick";
		case "floor-mapped":
			return "You read a scroll of magic mapping. Oh, now this scroll has a map on it";
		case "item-kind-identified":
			/* per kind, run-wide — never as if a held item changed (2026-07-18 playtest) */
			return `You now know which one is ${formatKnownItem(event.payload.kind)}; it is shown by its name from now on`;
		case "player-strengthened":
			return `You drink ${formatKnownItem("gain-strength-potion")}. You feel stronger, now. What bulging muscles! (strength ${event.payload.strength})`;
		case "ring-equipped": {
			const effect = RING_EQUIPPED_EFFECT[event.payload.kind];
			if (effect === undefined) {
				throw new Error(
					`unreachable: ring-equipped fired for non-ring kind ${event.payload.kind}`,
				);
			}
			/* original Rogue only says "you are now wearing" it — the effect line would give away an unknown ring */
			return identifiedItemKinds.includes(event.payload.kind)
				? `You are now wearing ${formatKnownItem(event.payload.kind)}. ${effect}`
				: `You are now wearing ${formatKnownItem(event.payload.kind)}`;
		}
		case "weapon-enchanted":
			return `You read ${formatKnownItem("enchant-weapon-scroll")}. Your weapon glows blue for a moment (${event.payload.stat === "hit" ? "hit" : "damage"} +${event.payload.bonus})`;
		case "armor-enchanted":
			return `You read ${formatKnownItem("enchant-armor-scroll")}. Your armor glows silver for a moment (armor +${event.payload.bonus})`;
		case "armor-protected":
			return `You read ${formatKnownItem("protect-armor-scroll")}. Your armor is covered by a shimmering gold shield`;
		case "player-confused":
			return `You drink ${formatKnownItem("confusion-potion")}. Wait, what's going on here. Huh? What? Who?`;
		case "player-levitated":
			return `You drink ${formatKnownItem("levitation-potion")}. You start to float in the air`;
		case "player-blinded":
			return `You drink ${formatKnownItem("blindness-potion")}. A cloak of darkness falls around you`;
		case "player-detected-monsters":
			return `You drink ${formatKnownItem("detect-monster-potion")}. You sense the presence of monsters!`;
		case "player-hallucinated":
			return `You drink ${formatKnownItem("hallucination-potion")}. Oh, wow! Everything seems so cosmic!`;
	}
};
