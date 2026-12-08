import type { TrapKind } from "../../../game/events.ts";
import type { DungeonEvent } from "../eventGroups.ts";
import { formatEnemyName, formatWithArticle } from "./gameNames.ts";

/** The eight traps as the log and the catalog name them (extern.c's tr_name[]). */
export const TRAP_NAMES: Readonly<Record<TrapKind, string>> = {
	trapdoor: "trapdoor",
	arrow: "arrow trap",
	"sleeping-gas": "sleeping gas trap",
	bear: "beartrap",
	teleport: "teleport trap",
	dart: "poison dart trap",
	rust: "rust trap",
	mysterious: "mysterious trap",
};

/** Why `>`/`<` did nothing (original Rogue's d_level()/u_level() messages), by reason and direction. */
const STAIRS_REFUSAL_MESSAGES: Readonly<
	Record<
		"no-stairs" | "levitating" | "magically-blocked",
		Readonly<Record<"down" | "up", string>>
	>
> = {
	"no-stairs": { down: "I see no way down", up: "I see no way up" },
	levitating: {
		down: "You can't. You're floating off the ground!",
		up: "You can't. You're floating off the ground!",
	},
	"magically-blocked": {
		down: "Your way is magically blocked",
		up: "Your way is magically blocked (you need the Amulet to go up)",
	},
};

/** A mysterious trap's sensations — original Rogue's eleven T_MYST messages, in its order (the random colors fixed). */
const MYSTERY_MESSAGES: readonly string[] = [
	"You are suddenly in a parallel dimension",
	"The light in here suddenly seems different",
	"You feel a sting in the side of your neck",
	"Multi-colored lines swirl around you, then fade",
	"A light flashes in your eyes",
	"A spike shoots past your ear!",
	"Sparks dance across your armor",
	"You suddenly feel very thirsty",
	"You feel time speed up suddenly",
	"Time now seems to be going slower",
	"Your pack turns a different color!",
];

/** What springing a trap that hurt says, as be_trapped() words each. */
const formatTrapHurt = (kind: TrapKind, damage: number): string => {
	switch (kind) {
		case "arrow":
			return `Oh no! An arrow shot you for ${damage} damage`;
		case "dart":
			return `A small dart just hit you in the shoulder for ${damage} damage`;
		case "trapdoor":
		case "sleeping-gas":
		case "bear":
		case "teleport":
		case "rust":
		case "mysterious":
			return `You stepped on ${formatWithArticle(TRAP_NAMES[kind])} and took ${damage} damage`;
	}
};

/** What springing a trap that did no harm says. */
const formatTrapSprung = (kind: TrapKind): string => {
	switch (kind) {
		case "trapdoor":
			return "You fell into a trap!";
		case "arrow":
			return "An arrow shoots past you";
		case "sleeping-gas":
			return "A strange white mist envelops you and you fall asleep";
		case "bear":
			return "You are caught in a bear trap";
		case "teleport":
			return "You stepped on a teleport trap!";
		case "dart":
			return "A small dart whizzes by your ear and vanishes";
		case "rust":
			return "A gush of water hits you on the head";
		case "mysterious":
			return "You stepped on a mysterious trap!";
	}
};

/** The log line for a DungeonEvent (eventMessages.ts's formatEvent hands these over). */
export const formatDungeonEvent = (event: DungeonEvent): string => {
	switch (event.type) {
		case "stairs-refused":
			return STAIRS_REFUSAL_MESSAGES[event.payload.reason][
				event.payload.direction
			];
		case "trap-triggered":
			return event.payload.damage > 0
				? formatTrapHurt(event.payload.kind, event.payload.damage)
				: formatTrapSprung(event.payload.kind);
		case "trap-found":
			return `You found ${formatWithArticle(TRAP_NAMES[event.payload.kind])}`;
		case "room-lit":
			return "The room is lit!";
		case "corridor-glowed":
			return "The corridor glows and then fades";
		case "maniacal-laughter":
			return "You read the scroll. You hear maniacal laughter in the distance";
		case "scroll-turned-to-dust":
			return "The scroll turns to dust as you pick it up";
		case "magic-detected":
			return event.payload.count > 0
				? "You drink the potion. You sense the presence of magic on this level!"
				: "You drink the potion. You have a strange feeling for a moment, then it passes";
		case "food-detected":
			return event.payload.count > 0
				? "Your nose tingles and you smell food!"
				: "Your nose tingles";
		case "item-numbers-known":
			return "You read the scroll. Now you know its numbers (shown in your pack)";
		case "tingling":
			return "You have a tingling feeling";
		case "life-drained":
			return `The wand drains ${event.payload.lost} of your hit points, and the power strikes the monsters around you!`;
		case "enemy-drained":
			return `${formatEnemyName(event.payload.target)} is drained of life and dies!`;
		case "secret-door-found":
			return "You found a secret door!";
		case "player-stuck":
			return "You are still stuck in the bear trap";
		case "trap-mystery":
			return (
				MYSTERY_MESSAGES[event.payload.variant] ??
				"You feel a strange sensation"
			);
	}
};
