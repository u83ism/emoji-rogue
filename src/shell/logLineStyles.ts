import type { GameEvent } from "../game/events.ts";

// The color of a log line, by what the event means to the player — so the
// lines that matter stand out without reading them all (2026-12-06, 本人).
// Shared by the three lines under the map and the log overlay (LOG_KEY).

/**
 * What an event means to the player: `harm` hurts or hinders them, `strike`
 * is their blow or effect landing on a monster, `boon` helps them, `find`
 * turns up an item, gold or something hidden. `plain` is everything else
 * (moving between floors, equipping, an effect wearing off, a miss).
 */
type LogTone =
	| "death"
	| "victory"
	| "harm"
	| "strike"
	| "boon"
	| "find"
	| "plain";

export interface LogLineStyle {
	readonly color?: string;
	readonly bold?: boolean;
}

const LOG_TONE_STYLES: Readonly<Record<LogTone, LogLineStyle>> = {
	death: { color: "red", bold: true },
	victory: { color: "green", bold: true },
	harm: { color: "redBright" },
	strike: { color: "yellow" },
	boon: { color: "greenBright" },
	find: { color: "cyan" },
	plain: {},
};

/** Every event type's tone — a new type fails to compile until it is placed here. */
const LOG_TONES: Readonly<Record<GameEvent["type"], LogTone>> = {
	"player-died": "death",
	"game-won": "victory",
	"player-hit": "harm",
	"player-hungry": "harm",
	"player-weak": "harm",
	"player-fainted": "harm",
	"trap-triggered": "harm",
	"player-poisoned": "harm",
	"player-exhausted": "harm",
	"player-fell-asleep": "harm",
	"monster-created": "harm",
	"monsters-aggravated": "harm",
	"player-stuck": "harm",
	"gold-stolen": "harm",
	"item-stolen": "harm",
	"armor-rusted": "harm",
	"player-confused": "harm",
	"player-bolted": "harm",
	"life-drained": "harm",
	"enemy-hasted": "harm",
	"player-blinded": "harm",
	"equip-blocked-cursed": "harm",
	"curse-revealed": "harm",
	"player-flamed": "harm",
	"player-hallucinated": "harm",
	"player-drained": "harm",
	"player-level-drained": "harm",
	"player-gazed": "harm",
	"player-strength-drained": "harm",
	"player-frozen": "harm",
	"player-held": "harm",
	"enemy-hit": "strike",
	"enemy-defeated": "strike",
	"missile-hit": "strike",
	"wand-struck": "strike",
	"bolt-hit": "strike",
	"enemy-drained": "strike",
	"enemy-flamed": "strike",
	"enemy-slowed": "strike",
	"enemy-slowed-removed": "strike",
	"enemy-confused": "strike",
	"enemy-held": "strike",
	"player-healed": "boon",
	"player-ate": "boon",
	"strength-restored": "boon",
	"player-strengthened": "boon",
	"player-hasted": "boon",
	"player-sees-invisible": "boon",
	"weapon-enchanted": "boon",
	"armor-enchanted": "boon",
	"armor-protected": "boon",
	"armor-rust-blocked": "boon",
	"items-decursed": "boon",
	"player-leveled-up": "boon",
	"item-picked-up": "find",
	"gold-collected": "find",
	"amulet-obtained": "find",
	"enemy-gold-drop": "find",
	"item-kind-identified": "find",
	"item-numbers-known": "find",
	"floor-mapped": "find",
	"magic-detected": "find",
	"food-detected": "find",
	"player-detected-monsters": "find",
	"trap-found": "find",
	"secret-door-found": "find",
	"floor-descended": "plain",
	"floor-ascended": "plain",
	"stairs-refused": "plain",
	"inventory-full": "plain",
	"item-dropped": "plain",
	"weapon-equipped": "plain",
	"armor-equipped": "plain",
	"ring-equipped": "plain",
	"item-unequipped": "plain",
	"armor-already-worn": "plain",
	"ring-hands-full": "plain",
	"wand-empty": "plain",
	"scroll-wasted": "plain",
	"scroll-turned-to-dust": "plain",
	"maniacal-laughter": "plain",
	"player-teleported": "plain",
	"trap-mystery": "plain",
	"missile-landed": "plain",
	"missile-missed": "plain",
	"magic-missile-vanished": "plain",
	"bolt-missed": "plain",
	"bolt-deflected": "plain",
	"bolt-dodged": "plain",
	tingling: "plain",
	"room-lit": "plain",
	"corridor-glowed": "plain",
	"enemy-polymorphed": "plain",
	"enemy-pulled": "plain",
	"enemy-unslowed": "plain",
	"enemy-teleported": "plain",
	"hands-glowing": "plain",
	"hands-stopped-glowing": "plain",
	"flame-dodged": "plain",
	"xeroc-revealed": "plain",
	"player-attack-missed": "plain",
	"enemy-attack-missed": "plain",
	"player-levitated": "plain",
	"see-invisible-faded": "plain",
	"haste-faded": "plain",
	"confusion-faded": "plain",
	"levitation-faded": "plain",
	"blindness-faded": "plain",
	"paralysis-faded": "plain",
	"detect-monsters-faded": "plain",
	"hallucination-faded": "plain",
};

/** The color (and, for death and victory, boldness) of `event`'s log line. */
export const toLogLineStyle = (event: GameEvent): LogLineStyle =>
	LOG_TONE_STYLES[LOG_TONES[event.type]];
