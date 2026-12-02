import { toXy } from "../indexing.js";

/** Direction vectors by topology (4, 6 or 8 neighbors). */
const DIRS = {
	4: [
		[0, -1],
		[1, 0],
		[0, 1],
		[-1, 0],
	],
	8: [
		[0, -1],
		[1, -1],
		[1, 0],
		[1, 1],
		[0, 1],
		[-1, 1],
		[-1, 0],
		[-1, -1],
	],
	6: [
		[-1, -1],
		[1, -1],
		[2, 0],
		[1, 1],
		[-1, 1],
		[-2, 0],
	],
};

export type PassableCallback = (x: number, y: number) => boolean;
/** Whether one step from (fromX, fromY) to the neighboring (toX, toY) is allowed — for rules on the edge rather than the tile, like no cutting a corner diagonally. */
export type StepCallback = (
	fromX: number,
	fromY: number,
	toX: number,
	toY: number,
) => boolean;

/**
 * The direction vectors used for neighbor lookups, in the order pathfinders
 * should try them (reordered for 8-topology so vertical/horizontal directions
 * come first, for a more aesthetic result).
 */
export const getPathDirs = (topology: 4 | 6 | 8): [number, number][] => {
	const dirs = DIRS[topology].map(toXy);
	if (topology === 8) {
		const [d0, d1, d2, d3, d4, d5, d6, d7] = dirs;
		if (
			d0 === undefined ||
			d1 === undefined ||
			d2 === undefined ||
			d3 === undefined ||
			d4 === undefined ||
			d5 === undefined ||
			d6 === undefined ||
			d7 === undefined
		) {
			throw new Error("unreachable: 8-topology must have 8 direction vectors");
		}
		return [d0, d2, d4, d6, d1, d3, d5, d7];
	}
	return dirs;
};

/** Passable neighbors of (cx, cy) along the given direction vectors (and, given `canStep`, reachable in one step). */
export const getNeighbors = (
	dirs: readonly [number, number][],
	passable: PassableCallback,
	cx: number,
	cy: number,
	canStep?: StepCallback,
): [number, number][] => {
	const result: [number, number][] = [];
	for (const [dx, dy] of dirs) {
		const x = cx + dx;
		const y = cy + dy;
		if (!passable(x, y)) {
			continue;
		}
		if (canStep !== undefined && !canStep(cx, cy, x, y)) {
			continue;
		}
		result.push([x, y]);
	}
	return result;
};
