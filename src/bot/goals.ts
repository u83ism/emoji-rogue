import { INVENTORY_CAPACITY } from "../game/balance.ts";
import type { GameState, Position } from "../game/state.ts";
import { encodePointKey } from "../pointkey.ts";
import { findNearestReachableTarget } from "./pathfinding.ts";
import type { BotKnowledge } from "./perception/knowledge.ts";
import {
	findSearchSpot,
	isFrontier,
	SEARCHES_PER_SPOT,
} from "./searchSpots.ts";

export type BotGoalKind = "loot" | "explore" | "stairs" | "search";

/** A committed destination tile the bot is currently walking toward. */
export interface BotGoal {
	readonly kind: BotGoalKind;
	readonly x: number;
	readonly y: number;
}

const isLootGoal = (
	state: GameState,
	knowledge: BotKnowledge,
	x: number,
	y: number,
): boolean => {
	const loot = knowledge.loot.get(encodePointKey(x, y));
	return (
		loot === "gold" ||
		(loot === "item" && state.inventory.length < INVENTORY_CAPACITY)
	);
};

/**
 * The floors the bot explores to the last corner before taking the stairs;
 * below them it goes down as soon as it has found the stairs (and picked up
 * the loot in sight). Walking every floor out costs food and meets the
 * wandering monsters — over 400 seeds (and again over 400 others) going down
 * early from the third floor on reached about 0.7 floors deeper on average
 * than exploring every floor, and more than going down early everywhere.
 */
export const FULLY_EXPLORED_FLOORS = 2;

/**
 * Picks the next destination from what the bot has seen: the nearest
 * remembered loot (gold always, an item while the pack has room), then —
 * below the FULLY_EXPLORED_FLOORS — the stairs once seen and walkable to,
 * then the nearest edge of the seen map, then the stairs anyway,
 * and with the floor seen out and no way to the stairs (not found, or cut
 * off — after a teleport, say), a spot to search for a secret door or
 * passage. Undefined when there is nothing left to do at all.
 *
 * `blacklist` excludes tiles a previous goal got stuck oscillating around
 * (see memory.ts's cycle detection); it never excludes the stairs.
 */
export const chooseGoal = (
	state: GameState,
	knowledge: BotKnowledge,
	blacklist: ReadonlySet<string>,
): BotGoal | undefined => {
	const usable = (x: number, y: number): boolean =>
		!blacklist.has(encodePointKey(x, y));
	const find = (
		isTarget: (x: number, y: number) => boolean,
	): Position | undefined =>
		findNearestReachableTarget(knowledge.knownTerrain, state.player, isTarget);

	const loot = find(
		(x, y) => usable(x, y) && isLootGoal(state, knowledge, x, y),
	);
	if (loot !== undefined) {
		return { kind: "loot", x: loot.x, y: loot.y };
	}
	const stairs = knowledge.stairs;
	const stairsReachable =
		stairs !== undefined &&
		((state.player.x === stairs.x && state.player.y === stairs.y) ||
			find((x, y) => x === stairs.x && y === stairs.y) !== undefined);
	if (stairsReachable && state.floor > FULLY_EXPLORED_FLOORS) {
		return { kind: "stairs", ...stairs };
	}
	const frontier = find((x, y) => usable(x, y) && isFrontier(knowledge, x, y));
	if (frontier !== undefined) {
		return { kind: "explore", x: frontier.x, y: frontier.y };
	}
	if (stairsReachable) {
		return { kind: "stairs", ...stairs };
	}
	const spot = findSearchSpot(state.player, knowledge, blacklist);
	return spot === undefined ? undefined : { kind: "search", ...spot };
};

/** Whether a previously chosen goal is still worth pursuing, given what the bot knows now. */
export const isGoalStillValid = (
	state: GameState,
	knowledge: BotKnowledge,
	goal: BotGoal,
): boolean => {
	switch (goal.kind) {
		case "loot":
			return isLootGoal(state, knowledge, goal.x, goal.y);
		case "explore":
			return isFrontier(knowledge, goal.x, goal.y);
		case "stairs":
			return true;
		case "search": {
			/* until this round's searches are spent */
			const count =
				knowledge.searchCounts.get(encodePointKey(goal.x, goal.y)) ?? 0;
			return count === 0 || count % SEARCHES_PER_SPOT !== 0;
		}
	}
};
