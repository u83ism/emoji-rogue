import {
	ARROW_TRAP_DAMAGE_DICE,
	BEAR_TRAP_STUCK_TURNS,
	DART_TRAP_DAMAGE_DICE,
	MAX_TRAPS_PER_FLOOR,
	SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
} from "../../../../game/balance.ts";
import type { TrapKind } from "../../../../game/events.ts";

// The traps' sentences in the English catalog. Numbers come interpolated
// from balance.ts.

/** Every trap kind shares one placement rule (floor/traps.ts). */
export const TRAP_SPAWN_DESCRIPTION = `On level N, traps appear with chance N/10, 1 to N/4 of them (at most ${MAX_TRAPS_PER_FLOOR}). All 8 kinds equally likely`;

export const TRAP_EFFECTS: Readonly<Record<TrapKind, string>> = {
	trapdoor: "You fall through to the next level",
	arrow: `An arrow shoots at you (as likely to hit as a monster one level below yours). A hit deals ${ARROW_TRAP_DAMAGE_DICE.count}d${ARROW_TRAP_DAMAGE_DICE.sides}; a miss drops the arrow at your feet`,
	"sleeping-gas": `No damage, but you fall asleep and can't move for ${SLEEPING_GAS_TRAP_PARALYSIS_DURATION} turns`,
	bear: `No damage, but you can't leave the square until you have tried to move ${BEAR_TRAP_STUCK_TURNS} times (you can still attack and use your pack)`,
	teleport: "Sends you to a random spot on the level",
	dart: `A poison dart shoots at you; the better your armor, the likelier it misses. A hit deals ${DART_TRAP_DAMAGE_DICE.count}d${DART_TRAP_DAMAGE_DICE.sides}, and failing a save against poison lowers your strength by 1 (a ring of sustain strength stops it)`,
	rust: "No damage, but your worn armor rusts, its armor down by 1 (a scroll of protect armor or a ring of maintain armor stops it)",
	mysterious: "Only a strange sensation; nothing happens",
};
