import type { Action, Direction, GameState } from "../game/state.ts";
import { encodePointKey } from "../pointkey.ts";
import type { BotGoal } from "./goals.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
} from "./perception/knowledge.ts";
import { SEARCHES_PER_SPOT } from "./searchSpots.ts";

/** How many recent player positions to keep for oscillation detection. */
const RECENT_POSITION_WINDOW = 20;
/** Revisiting the current tile this many times within the window counts as circling, not exploring. */
const REPEAT_VISIT_THRESHOLD = 6;

export interface BotMemory {
	readonly floor: number;
	readonly goal: BotGoal | undefined;
	/** Goal tiles to skip on this floor — set by the policy when a goal turns out to be a dead end, cleared whenever more of the map comes into sight. */
	readonly blacklistedGoals: ReadonlySet<string>;
	/** Point keys of where the last few steps led, oldest first, reset on every floor change. */
	readonly recentPositionKeys: readonly string[];
	readonly lastProgressSignature: string;
	/** Consecutive turns with no measurable progress at all — see buildProgressSignature. */
	readonly stagnantTurns: number;
	/** What the bot has seen (knowledge.ts) — the only view of the game its decisions read. */
	readonly knowledge: BotKnowledge;
	/** The action the bot chose last turn — how the knowledge counts searches and fizzled wands. */
	readonly lastAction: Action | undefined;
	/** The way the bot paces while blind (combatPolicy.ts's decideBlindStep), kept from turn to turn. */
	readonly blindDirection: Direction | undefined;
}

export const buildInitialBotMemory = (): BotMemory => ({
	floor: 1,
	goal: undefined,
	blacklistedGoals: new Set(),
	recentPositionKeys: [],
	lastProgressSignature: "",
	stagnantTurns: 0,
	knowledge: buildInitialBotKnowledge(),
	lastAction: undefined,
	blindDirection: undefined,
});

const countSeenCells = (knowledge: BotKnowledge): number =>
	knowledge.seen.reduce(
		(total, column) => total + column.filter(Boolean).length,
		0,
	);

/** Rounds of search (goals.ts) one tile counts toward progress — past that, searching the same spot again is going nowhere. */
const PROGRESS_SEARCH_ROUNDS = 3;

/** Searches made, counting at most PROGRESS_SEARCH_ROUNDS rounds from one tile. */
const countSearches = (knowledge: BotKnowledge): number =>
	[...knowledge.searchCounts.values()].reduce(
		(total, count) =>
			total + Math.min(count, SEARCHES_PER_SPOT * PROGRESS_SEARCH_ROUNDS),
		0,
	);

/**
 * A cheap fingerprint of "has anything the run cares about changed", from
 * what the player can see: floor depth, the loot remembered, the pack,
 * gold, the amulet, experience, HP (resting to heal is progress), how much
 * of the map has been seen and how much searching done. Two turns with the
 * same signature mean the run is not moving forward by any measure, whether
 * that is a policy bug looping in place or a genuine dead end.
 */
const buildProgressSignature = (
	state: GameState,
	knowledge: BotKnowledge,
): string =>
	[
		state.floor,
		knowledge.loot.size,
		state.inventory.length,
		state.goldCollected,
		state.hasAmulet,
		state.playerExperience,
		state.playerHp,
		countSeenCells(knowledge),
		countSearches(knowledge),
	].join("|");

/**
 * Carries BotMemory forward by one turn: the knowledge updated with what is
 * in sight now, everything floor-scoped (goal, blacklist, position history)
 * reset when the floor changed since last turn, and the stagnation counter.
 */
export const deriveNextBotMemory = (
	state: GameState,
	previousMemory: BotMemory,
): BotMemory => {
	const floorChanged = state.floor !== previousMemory.floor;
	const positionKey = encodePointKey(state.player.x, state.player.y);
	/* only a step that got somewhere counts — standing still on purpose
	 * (resting, searching) or swinging at a monster is not circling */
	const stepped =
		previousMemory.lastAction?.type === "move" &&
		previousMemory.recentPositionKeys.at(-1) !== positionKey;
	const recentPositionKeys = floorChanged
		? [positionKey]
		: stepped
			? [...previousMemory.recentPositionKeys, positionKey].slice(
					-RECENT_POSITION_WINDOW,
				)
			: previousMemory.recentPositionKeys;
	const knowledge = deriveNextBotKnowledge(
		state,
		previousMemory.knowledge,
		previousMemory.lastAction,
	);

	const signature = buildProgressSignature(state, knowledge);
	/* blind or laid out, waiting is all there is to do — not a stall */
	const incapacitated =
		state.blindTurnsRemaining > 0 || state.paralyzedTurnsRemaining > 0;
	const stagnantTurns =
		signature === previousMemory.lastProgressSignature && !incapacitated
			? previousMemory.stagnantTurns + 1
			: 0;

	return {
		floor: state.floor,
		goal: floorChanged ? undefined : previousMemory.goal,
		/* a wider map may open a way to a goal given up on */
		blacklistedGoals:
			floorChanged ||
			countSeenCells(knowledge) !== countSeenCells(previousMemory.knowledge)
				? new Set()
				: previousMemory.blacklistedGoals,
		recentPositionKeys,
		lastProgressSignature: signature,
		stagnantTurns,
		knowledge,
		lastAction: previousMemory.lastAction,
		blindDirection:
			state.blindTurnsRemaining > 0 ? previousMemory.blindDirection : undefined,
	};
};

/**
 * True once the current tile has been revisited enough times recently to
 * call it an oscillation loop (e.g. pacing a dead-end corridor back and
 * forth) rather than genuine progress toward the current goal.
 */
export const isCyclingInPlace = (memory: BotMemory): boolean => {
	const currentPositionKey = memory.recentPositionKeys.at(-1);
	if (currentPositionKey === undefined) {
		return false;
	}
	const repeatCount = memory.recentPositionKeys.filter(
		(key) => key === currentPositionKey,
	).length;
	return repeatCount >= REPEAT_VISIT_THRESHOLD;
};
