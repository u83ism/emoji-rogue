import type { Position, Stairs } from "./state.ts";

// Column-major grid builders shared by floor generation and the arena
// fixture, and where the arena's staircase goes on its grid.

/** An empty room filling the whole width×height grid: wall around the edge, floor inside (rot.js's arena generator). */
export const buildArenaColumns = (width: number, height: number): number[][] =>
	Array.from({ length: width }, (_, x) =>
		Array.from({ length: height }, (_, y) =>
			x > 0 && y > 0 && x < width - 1 && y < height - 1 ? 0 : 1,
		),
	);

export const buildEmptyColumns = (width: number): number[][] => {
	const columns: number[][] = [];
	for (let x = 0; x < width; x++) {
		columns.push([]);
	}
	return columns;
};

export const buildUnexploredColumns = (
	width: number,
	height: number,
): boolean[][] => {
	const columns: boolean[][] = [];
	for (let x = 0; x < width; x++) {
		columns.push(new Array<boolean>(height).fill(false));
	}
	return columns;
};

/**
 * The bottom-right-most floor tile that is not the player's own — a fixed,
 * deterministic staircase spot for the arena fixture. Falls back to the
 * player's tile on a one-tile arena.
 */
export const pickArenaStairs = (
	terrain: readonly (readonly number[])[],
	player: Position,
): Stairs => {
	for (let x = terrain.length - 1; x >= 0; x--) {
		const column = terrain[x] ?? [];
		for (let y = column.length - 1; y >= 0; y--) {
			if (column[y] === 0 && !(x === player.x && y === player.y)) {
				return { x, y };
			}
		}
	}
	return { ...player };
};
