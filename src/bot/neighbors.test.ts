import { describe, expect, it } from "vitest";
import {
	getNeighbors,
	getPathDirs,
	type PassableCallback,
} from "./neighbors.js";

/** An open 3x3 field. */
const OPEN: PassableCallback = (x, y) => x >= 0 && x < 3 && y >= 0 && y < 3;

describe("getPathDirs", () => {
	it("tries the four straight directions before the diagonals in 8-topology", () => {
		const dirs = getPathDirs(8);
		expect(dirs).toHaveLength(8);
		expect(dirs.slice(0, 4).every(([dx, dy]) => dx === 0 || dy === 0)).toBe(
			true,
		);
		expect(dirs.slice(4).every(([dx, dy]) => dx !== 0 && dy !== 0)).toBe(true);
	});

	it("gives four straight directions in 4-topology", () => {
		expect(getPathDirs(4)).toEqual([
			[0, -1],
			[1, 0],
			[0, 1],
			[-1, 0],
		]);
	});
});

describe("getNeighbors", () => {
	it("lists only passable neighbors, in the order of the directions", () => {
		expect(getNeighbors(getPathDirs(8), OPEN, 0, 0)).toEqual([
			[1, 0],
			[0, 1],
			[1, 1],
		]);
	});

	it("leaves out the steps canStep rules out", () => {
		const straightOnly = (
			fromX: number,
			fromY: number,
			toX: number,
			toY: number,
		): boolean => fromX === toX || fromY === toY;
		expect(getNeighbors(getPathDirs(8), OPEN, 1, 1, straightOnly)).toEqual([
			[1, 0],
			[2, 1],
			[1, 2],
			[0, 1],
		]);
	});
});
