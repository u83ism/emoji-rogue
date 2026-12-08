import type { GameEvent, ItemKind } from "../../../game/events.ts";
import type { ItemAppearances } from "../../../game/items/appearances.ts";
import { isDungeonEvent } from "../eventGroups.ts";
import { formatDungeonEvent } from "./dungeonEventMessages.ts";
import {
	BOLT_NAMES,
	capitalize,
	EQUIPMENT_NAMES,
	formatDeathMessage,
	formatEnemyName,
	formatItemDisplayName,
	formatWithArticle,
} from "./gameNames.ts";
import { formatItemUseEvent } from "./itemEventMessages.ts";

/** A log line before capitalizing: original Rogue 5.4's wording where it has one, with this game's numbers added. */
const formatEventText = (
	event: GameEvent,
	identifiedItemKinds: readonly ItemKind[],
	appearances?: ItemAppearances,
): string => {
	if (isDungeonEvent(event)) {
		return formatDungeonEvent(event);
	}
	switch (event.type) {
		case "player-hit" /* 0 for the aquator (its attacks just rust) and the nymph (0d0) */:
			return event.payload.damage > 0
				? `${formatEnemyName(event.payload.by)} hits you for ${event.payload.damage} damage`
				: `${formatEnemyName(event.payload.by)} hits you`;
		case "enemy-hit":
			return `You hit ${formatEnemyName(event.payload.target)} for ${event.payload.damage} damage`;
		case "enemy-defeated":
			return `You have defeated ${formatEnemyName(event.payload.target)}!`;
		case "player-healed":
		case "item-picked-up":
		case "inventory-full":
		case "item-dropped":
		case "weapon-equipped":
		case "armor-equipped":
		case "item-unequipped":
		case "equip-blocked-cursed":
		case "curse-revealed":
		case "ring-hands-full":
		case "armor-already-worn":
		case "strength-restored":
		case "player-hasted":
		case "player-fell-asleep":
		case "monster-created":
		case "monsters-aggravated":
		case "hands-glowing":
		case "player-sees-invisible":
		case "player-exhausted":
		case "wand-empty":
		case "scroll-wasted":
		case "items-decursed":
		case "player-ate":
		case "player-poisoned":
		case "floor-mapped":
		case "item-kind-identified":
		case "player-strengthened":
		case "ring-equipped":
		case "weapon-enchanted":
		case "armor-enchanted":
		case "armor-protected":
		case "player-confused":
		case "player-levitated":
		case "player-blinded":
		case "player-detected-monsters":
		case "player-hallucinated":
			return formatItemUseEvent(event, identifiedItemKinds, appearances);
		case "player-died":
			return formatDeathMessage(event.payload.by);
		case "floor-descended":
			return `You go down to level ${event.payload.floor}`;
		case "floor-ascended":
			return `You climb up to level ${event.payload.floor}`;
		case "amulet-obtained":
			return "You found the Amulet of Yendor!";
		case "game-won":
			return "You made it out of the Dungeons of Doom with the Amulet of Yendor!";
		case "player-hungry":
			return "You are starting to get hungry";
		case "player-weak":
			return "You are starting to feel weak";
		case "player-fainted":
			return "You faint from lack of food!";
		case "gold-collected":
			return `You found ${event.payload.amount} gold pieces`;
		case "player-teleported":
			/* a trap logs itself first; the ring's jump is just this */
			return event.payload.source === "teleport-scroll"
				? "You read the scroll. You are teleported!"
				: "You are teleported!";
		case "gold-stolen":
			return event.payload.amount > 0
				? `Your purse feels lighter (${event.payload.amount} gold stolen by the thief)`
				: "The thief grabs at your purse, but steals nothing";
		case "item-stolen":
			return `She stole ${formatWithArticle(formatItemDisplayName(event.payload.kind, identifiedItemKinds, event.payload.variant, appearances))}!`;
		case "armor-rust-blocked":
			return "The rust vanishes instantly!";
		case "armor-rusted":
			return `Your armor weakens (armor -${event.payload.amount})`;
		case "missile-hit":
			return `The ${EQUIPMENT_NAMES[event.payload.variant]} hits ${formatEnemyName(event.payload.target)} for ${event.payload.damage} damage`;
		case "missile-landed":
			return `The ${EQUIPMENT_NAMES[event.payload.variant]} hits nothing`;
		case "missile-missed":
			return `The ${EQUIPMENT_NAMES[event.payload.variant]} misses ${formatEnemyName(event.payload.target)}`;
		case "wand-struck":
			return `The magic missile hits ${formatEnemyName(event.payload.target)} for ${event.payload.damage} damage!`;
		case "magic-missile-vanished":
			return `The missile vanishes with a puff of smoke before it reaches ${formatEnemyName(event.payload.target)}`;
		case "confusion-faded":
			return "You feel less confused now";
		case "enemy-slowed":
			return `${formatEnemyName(event.payload.target)} slows down!`;
		case "bolt-hit":
			return `The ${BOLT_NAMES[event.payload.kind]} hits ${formatEnemyName(event.payload.target)} for ${event.payload.damage} damage!`;
		case "bolt-missed":
			return `The ${BOLT_NAMES[event.payload.kind]} whizzes past ${formatEnemyName(event.payload.target)}`;
		case "bolt-deflected":
			return "The flame bounces off the dragon";
		case "bolt-dodged":
			return `The ${BOLT_NAMES[event.payload.kind]} whizzes by you`;
		case "player-bolted":
			return `You are hit by the ${BOLT_NAMES[event.payload.kind]} for ${event.payload.damage} damage!`;
		case "enemy-polymorphed":
			return `The monster turns into ${formatEnemyName(event.payload.target)}!`;
		case "enemy-pulled":
			return `${formatEnemyName(event.payload.target)} is pulled next to you!`;
		case "enemy-hasted":
			return `${formatEnemyName(event.payload.target)} speeds up!`;
		case "enemy-unslowed":
			return `${formatEnemyName(event.payload.target)} is no longer slowed`;
		case "enemy-slowed-removed":
			return `${formatEnemyName(event.payload.target)} is no longer fast`;
		case "levitation-faded":
			return "You float gently to the ground";
		case "blindness-faded":
			return "The veil of darkness lifts";
		case "player-leveled-up":
			/* check_level()'s own line — the experience level, not the floor */
			return `Welcome to level ${event.payload.level}`;
		case "see-invisible-faded":
			return "You can no longer see invisible things";
		case "haste-faded":
			return "You feel yourself slowing down";
		case "paralysis-faded":
			return "You can move again";
		case "detect-monsters-faded":
			return "You no longer sense the monsters";
		case "enemy-gold-drop":
			return `${formatEnemyName(event.payload.by)} drops gold! You found ${event.payload.amount} gold pieces`;
		case "enemy-teleported":
			return `${formatEnemyName(event.payload.target)} is teleported away!`;
		case "enemy-confused":
			return `${formatEnemyName(event.payload.target)} appears confused`;
		case "player-flamed":
			return `You are hit by the dragon's flame for ${event.payload.damage} damage!`;
		case "enemy-flamed":
			return `The flame hits ${formatEnemyName(event.payload.target)} for ${event.payload.damage} damage`;
		case "flame-dodged":
			return "The dragon's flame whizzes by you";
		case "hands-stopped-glowing":
			return "Your hands stop glowing red";
		case "hallucination-faded":
			return "Everything looks SO boring now.";
		case "enemy-held":
			return `You read ${formatWithArticle(formatItemDisplayName("hold-monster-scroll", identifiedItemKinds, undefined, appearances))}. ${capitalize(formatEnemyName(event.payload.target))} freezes!`;
		case "player-drained":
			return `${formatEnemyName(event.payload.by)} drains your life. You suddenly feel weaker (max HP -${event.payload.maxHpLost})`;
		case "player-level-drained":
			return `You drop to level ${event.payload.level}`;
		case "player-gazed":
			return "The medusa's gaze has confused you";
		case "player-strength-drained":
			return `You feel a bite in your leg and now feel weaker (strength -${event.payload.strengthLost})`;
		case "player-frozen":
			return `You are frozen by the ice monster! (${event.payload.turns} turns)`;
		case "xeroc-revealed":
			return "Wait! That's a xeroc!";
		case "player-held":
			return `You are being held by ${formatEnemyName(event.payload.by)}!`;
		case "player-attack-missed":
			return `You miss ${formatEnemyName(event.payload.target)}`;
		case "enemy-attack-missed":
			return `${formatEnemyName(event.payload.by)} misses`;
	}
};

/** The log line for `event`, in English — the counterpart of i18n/ja/eventMessages.ts. */
export const formatEvent = (
	event: GameEvent,
	identifiedItemKinds: readonly ItemKind[],
	appearances?: ItemAppearances,
): string =>
	capitalize(formatEventText(event, identifiedItemKinds, appearances));
