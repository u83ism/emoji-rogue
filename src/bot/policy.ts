import { DIRECTION_VALUES, DIRECTION_VECTORS } from "../game/directions.ts";
import type { ItemKind } from "../game/events.ts";
import type { Action, Direction, GameState, Position } from "../game/state.ts";
import { encodePointKey } from "../pointkey.ts";
import {
	decideBlindStep,
	findAdjacentEnemyDirection,
	shouldRestToHeal,
} from "./combat/combatPolicy.ts";
import { decideEscape } from "./combat/escapePolicy.ts";
import { findAwakeEnemiesWithinReach } from "./combat/fightOdds.ts";
import { decideRangedAttack } from "./combat/rangedPolicy.ts";
import { type BotGoal, chooseGoal, isGoalStillValid } from "./goals.ts";
import { decideItemToUse } from "./items/itemUsePolicy.ts";
import {
	type BotMemory,
	deriveNextBotMemory,
	isCyclingInPlace,
} from "./memory.ts";
import { findNearestReachableTarget } from "./pathfinding.ts";

/**
 * Consecutive no-progress turns (see memory.ts's signature) before the bot
 * gives up on the whole run. A walk across an already-seen floor counts as
 * "no progress", so the limit has to exceed the longest such walk.
 */
export const STAGNATION_QUIT_TURNS = 300;

const findDirection = (from: Position, to: Position): Direction | undefined =>
	DIRECTION_VALUES.find((direction) => {
		const [dx, dy] = DIRECTION_VECTORS[direction];
		return from.x + dx === to.x && from.y + dy === to.y;
	});

export interface BotDecision {
	readonly action: Action;
	readonly memory: BotMemory;
}

const isAt = (state: GameState, goal: BotGoal): boolean =>
	state.player.x === goal.x && state.player.y === goal.y;

/**
 * Walking toward the current goal, recomputed when reached, invalidated, or
 * stuck oscillating in place (see isCyclingInPlace): standing on the stairs
 * goal, take them (descend, or ascend with the amulet); standing on a search
 * spot, search; with nothing at all left to do, search where it stands.
 */
const decideGoalStep = (state: GameState, memory: BotMemory): BotDecision => {
	const knowledge = memory.knowledge;
	const searching = memory.goal?.kind === "search" && isAt(state, memory.goal);
	const cycling = !searching && isCyclingInPlace(memory);
	const blacklistedGoals =
		cycling && memory.goal !== undefined
			? new Set([
					...memory.blacklistedGoals,
					encodePointKey(memory.goal.x, memory.goal.y),
				])
			: memory.blacklistedGoals;
	const reusableGoal =
		!cycling &&
		memory.goal !== undefined &&
		isGoalStillValid(state, knowledge, memory.goal)
			? memory.goal
			: undefined;
	/* with every goal left blacklisted, give them all another chance */
	const chosen = reusableGoal ?? chooseGoal(state, knowledge, blacklistedGoals);
	const goal = chosen ?? chooseGoal(state, knowledge, new Set());
	const next = {
		...memory,
		goal,
		blacklistedGoals:
			chosen === undefined ? new Set<string>() : blacklistedGoals,
	};

	/* a goal reached with nothing new to see there is simply dropped */
	if (goal === undefined || (goal.kind !== "stairs" && isAt(state, goal))) {
		return {
			action: { type: "search" },
			memory: goal?.kind === "search" ? next : { ...next, goal: undefined },
		};
	}
	if (goal.kind === "stairs" && isAt(state, goal)) {
		/* levitating, the stairs can't be taken, so wait it out */
		const stairsAction: Action =
			state.levitationTurnsRemaining > 0
				? { type: "wait" }
				: { type: state.hasAmulet ? "ascend" : "descend" };
		return { action: stairsAction, memory: next };
	}

	const step = findNearestReachableTarget(
		knowledge.knownTerrain,
		state.player,
		(x, y) => x === goal.x && y === goal.y,
	);
	const direction =
		step === undefined ? undefined : findDirection(state.player, step.nextStep);
	if (direction === undefined) {
		/* the goal turned out unreachable from here — blacklist it and pick
		 * again next turn instead of retrying forever */
		return {
			action: { type: "search" },
			memory: {
				...next,
				goal: undefined,
				blacklistedGoals: new Set([
					...blacklistedGoals,
					encodePointKey(goal.x, goal.y),
				]),
			},
		};
	}
	return { action: { type: "move", payload: { direction } }, memory: next };
};

/**
 * One turn of the bot, which plays from what the player can see (its
 * memory's knowledge — knowledge.ts), never from the hidden parts of the
 * state:
 *  1. Give up the whole run (a "quit" action) once hundreds of turns pass
 *     with no measurable progress at all — the backstop for a policy bug.
 *  2. Paralyzed: wait, same as any action would resolve to.
 *  3. Get out of a fight expected to cost too much HP (escapePolicy.ts).
 *  4. Shoot or throw at an awake monster, or switch weapons for it
 *     (rangedPolicy.ts).
 *  5. Out of any fight, use a held item worth using (itemUsePolicy.ts) —
 *     identifying unknown ones by trying them while it is safe.
 *  6. Strike a monster within reach.
 *  7. Rest (by searching) while wounded and nothing awake is in sight.
 *  8. Otherwise walk toward the current goal (decideGoalStep).
 */
const decideWithMemory = (
	state: GameState,
	memory: BotMemory,
	disabledItemKinds: ReadonlySet<ItemKind>,
): BotDecision => {
	const knowledge = memory.knowledge;
	if (memory.stagnantTurns >= STAGNATION_QUIT_TURNS) {
		return { action: { type: "quit" }, memory };
	}
	if (state.paralyzedTurnsRemaining > 0) {
		return { action: { type: "wait" }, memory };
	}
	const escapeDecision = decideEscape(state, knowledge);
	if (escapeDecision !== undefined) {
		return { action: escapeDecision.action, memory };
	}
	const ranged = decideRangedAttack(state, knowledge);
	if (ranged !== undefined) {
		return { action: ranged.action, memory };
	}
	if (findAwakeEnemiesWithinReach(state, knowledge).length === 0) {
		const itemToUse = decideItemToUse(state, knowledge, disabledItemKinds);
		if (itemToUse !== undefined) {
			return { action: { type: "use-item", payload: itemToUse }, memory };
		}
	}
	if (state.blindTurnsRemaining > 0) {
		const blind = decideBlindStep(state, knowledge, memory.blindDirection);
		return {
			action: blind.action,
			memory: { ...memory, blindDirection: blind.direction },
		};
	}
	const attackDirection = findAdjacentEnemyDirection(state, knowledge);
	if (attackDirection !== undefined) {
		return {
			action: { type: "move", payload: { direction: attackDirection } },
			memory,
		};
	}
	if (shouldRestToHeal(state, knowledge)) {
		return { action: { type: "search" }, memory };
	}
	return decideGoalStep(state, memory);
};

/**
 * The bot's action for this turn, with its memory carried forward
 * (deriveNextBotMemory) and the chosen action remembered for the next.
 *
 * `disabledItemKinds` is a balance-experiment knob (see itemUsePolicy.ts's
 * decideItemToUse) — empty by default, so normal play is unaffected.
 */
export const decideAction = (
	state: GameState,
	previousMemory: BotMemory,
	disabledItemKinds: ReadonlySet<ItemKind> = new Set(),
): BotDecision => {
	const memory = deriveNextBotMemory(state, previousMemory);
	const decision = decideWithMemory(state, memory, disabledItemKinds);
	return {
		action: decision.action,
		memory: { ...decision.memory, lastAction: decision.action },
	};
};
