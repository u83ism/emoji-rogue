import type { Position } from "../game/state.ts";
import { decodePointKey, encodePointKey } from "../pointkey.ts";
import { buildStepDistanceMap } from "./pathfinding.ts";
import type { BotKnowledge } from "./perception/knowledge.ts";

// Where on the map seen so far more of the floor may yet turn up: its edges
// (isFrontier), and the walls worth searching for a secret door or passage
// once the edges are walked out (findSearchSpot).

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

/** Steps of walking that cost as much as one point of a search spot's score. */
const SEARCH_WALK_STEPS_PER_POINT = 2;

/**
 * The best spot to search from, if any is worth it: among the tiles the
 * player can walk to, the top scoreSearchSpot less a point for every
 * SEARCH_WALK_STEPS_PER_POINT steps away.
 */
export const findSearchSpot = (
	player: Position,
	knowledge: BotKnowledge,
	blacklist: ReadonlySet<string>,
): Position | undefined => {
	const distances = buildStepDistanceMap(knowledge.knownTerrain, player);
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
