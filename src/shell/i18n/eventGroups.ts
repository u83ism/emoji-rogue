import type { GameEvent } from "../../game/events.ts";

// How the log's events are grouped for wording, the same in every
// language: each language's eventMessages.ts hands the dungeon's events to
// its dungeonEventMessages.ts and the player's own item events to its
// itemEventMessages.ts, each file kept under the 200-line limit.

/** The events about the dungeon itself — its traps, staircase, secret doors and light — and the drain life wand's. */
const DUNGEON_EVENT_TYPES = [
	"stairs-refused",
	"trap-triggered",
	"trap-found",
	"secret-door-found",
	"tingling",
	"item-numbers-known",
	"food-detected",
	"magic-detected",
	"maniacal-laughter",
	"scroll-turned-to-dust",
	"room-lit",
	"corridor-glowed",
	"life-drained",
	"enemy-drained",
	"player-stuck",
	"trap-mystery",
] as const satisfies readonly GameEvent["type"][];

export type DungeonEvent = Extract<
	GameEvent,
	{ type: (typeof DUNGEON_EVENT_TYPES)[number] }
>;

/** Whether `event` is a DungeonEvent — formatEvent hands those over before its own switch. */
export const isDungeonEvent = (event: GameEvent): event is DungeonEvent =>
	DUNGEON_EVENT_TYPES.some((type) => type === event.type);

/** The events about the player's own items — picking up, wearing, drinking, reading, zapping. */
export type ItemUseEvent = Extract<
	GameEvent,
	{
		type:
			| "player-healed"
			| "item-picked-up"
			| "inventory-full"
			| "item-dropped"
			| "weapon-equipped"
			| "armor-equipped"
			| "item-unequipped"
			| "equip-blocked-cursed"
			| "curse-revealed"
			| "wand-empty"
			| "ring-hands-full"
			| "armor-already-worn"
			| "strength-restored"
			| "player-hasted"
			| "player-fell-asleep"
			| "monster-creation-failed"
			| "monsters-aggravated"
			| "hands-glowing"
			| "player-sees-invisible"
			| "player-exhausted"
			| "scroll-wasted"
			| "items-decursed"
			| "player-ate"
			| "player-poisoned"
			| "floor-mapped"
			| "item-kind-identified"
			| "player-strengthened"
			| "ring-equipped"
			| "weapon-enchanted"
			| "armor-enchanted"
			| "armor-protected"
			| "player-confused"
			| "player-levitated"
			| "player-blinded"
			| "player-detected-monsters"
			| "player-hallucinated";
	}
>;
