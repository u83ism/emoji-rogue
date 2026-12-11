import { INVENTORY_CAPACITY } from "../game/balance.ts";
import type { GameState, Position } from "../game/state.ts";
import { decodePointKey, encodePointKey } from "../pointkey.ts";
import type { BotKnowledge } from "./knowledge.ts";
import {
	buildStepDistanceMap,
	findNearestReachableTarget,
} from "./pathfinding.ts";

export type BotGoalKind = "loot" | "explore" | "stairs" | "search";

/** A committed destination tile the bot is currently walking toward. */
export interface BotGoal {
	readonly kind: BotGoalKind;
	readonly x: number;
	readonly y: number;
}

/**
 * Searches spent on one spot in a round before trying another — a secret
 * door turns up 1 time in 5 (search.ts), so ten find one 89% of the time.
 * Once every spot has had its round, the next round starts.
 */
export const SEARCHES_PER_SPOT = 10;

/** How much a spot's score shrinks with every round already spent on it (scoreSearchSpot). */
const SEARCH_ROUND_DISCOUNT = 4;

const NEIGHBOR_OFFSETS: readonly (readonly [number, number])[] = [
	[-1, -1],
	[0, -1],
	[1, -1],
	[-1, 0],
	[1, 0],
	[-1, 1],
	[0, 1],
	[1, 1],
];

const ORTHOGONAL_OFFSETS: readonly (readonly [number, number])[] = [
	[0, -1],
	[1, 0],
	[0, 1],
	[-1, 0],
];

const isKnownFloor = (knowledge: BotKnowledge, x: number, y: number): boolean =>
	knowledge.knownTerrain[x]?.[y] === 0;

const isUnseen = (knowledge: BotKnowledge, x: number, y: number): boolean =>
	knowledge.seen[x]?.[y] === false;

/** A known floor tile at the edge of what has been seen — walking there shows more of the floor. */
export const isFrontier = (
	knowledge: BotKnowledge,
	x: number,
	y: number,
): boolean =>
	isKnownFloor(knowledge, x, y) &&
	NEIGHBOR_OFFSETS.some(([dx, dy]) => isUnseen(knowledge, x + dx, y + dy));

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

/** How much unseen ground lies past a wall `[dx, dy]` of floor tile (x, y): unseen tiles in the 5x5 box three tiles out. */
const countUnseenBeyond = (
	knowledge: BotKnowledge,
	x: number,
	y: number,
	[dx, dy]: readonly [number, number],
): number => {
	let count = 0;
	for (let i = -2; i <= 2; i++) {
		for (let j = -2; j <= 2; j++) {
			if (isUnseen(knowledge, x + dx * 3 + i, y + dy * 3 + j)) {
				count++;
			}
		}
	}
	return count;
};

/**
 * How promising (x, y) is as a place to search for a secret door or passage
 * — 0 when it is not floor. A wall with unseen ground past it scores by how
 * much; a dead end (one way out) scores double, as a corridor rarely ends
 * for nothing; every round of searches already spent there divides the
 * score by SEARCH_ROUND_DISCOUNT more, so a fresh spot comes first.
 */
const scoreSearchSpot = (
	knowledge: BotKnowledge,
	x: number,
	y: number,
): number => {
	if (!isKnownFloor(knowledge, x, y)) {
		return 0;
	}
	const rounds = Math.floor(
		(knowledge.searchCounts.get(encodePointKey(x, y)) ?? 0) / SEARCHES_PER_SPOT,
	);
	const beyond = ORTHOGONAL_OFFSETS.filter(
		([dx, dy]) => !isKnownFloor(knowledge, x + dx, y + dy),
	).reduce(
		(best, offset) =>
			Math.max(best, countUnseenBeyond(knowledge, x, y, offset)),
		0,
	);
	const exits = NEIGHBOR_OFFSETS.filter(([dx, dy]) =>
		isKnownFloor(knowledge, x + dx, y + dy),
	).length;
	return (
		(exits === 1 ? beyond * 2 : beyond) / (1 + SEARCH_ROUND_DISCOUNT * rounds)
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

/** Steps of walking that cost as much as one point of a search spot's score. */
const SEARCH_WALK_STEPS_PER_POINT = 2;

/**
 * The best spot to search from, if any is worth it: among the tiles the
 * player can walk to, the top scoreSearchSpot less a point for every
 * SEARCH_WALK_STEPS_PER_POINT steps away.
 */
const findSearchSpot = (
	state: GameState,
	knowledge: BotKnowledge,
	blacklist: ReadonlySet<string>,
): Position | undefined => {
	const distances = buildStepDistanceMap(knowledge.knownTerrain, state.player);
	let best: { key: string; value: number } | undefined;
	for (const [key, distance] of distances) {
		if (blacklist.has(key)) {
			continue;
		}
		const [x, y] = decodePointKey(key);
		const score = scoreSearchSpot(knowledge, x, y);
		const value = score - distance / SEARCH_WALK_STEPS_PER_POINT;
		if (score > 0 && (best === undefined || value > best.value)) {
			best = { key, value };
		}
	}
	if (best === undefined) {
		return undefined;
	}
	const [x, y] = decodePointKey(best.key);
	return { x, y };
};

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
	const spot = findSearchSpot(state, knowledge, blacklist);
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
