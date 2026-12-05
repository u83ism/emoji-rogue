import { describe, expect, it } from "vitest";
import { toRng, toRngState } from "../../../rng.ts";
import { carveMaze, type MazeBox } from "./levelMaze.ts";
import { rollRogue } from "./levelRooms.ts";

/** A middle-row maze on the 80x24 map: the cell's 26x8 less one, at (27, 8). */
const BOX: MazeBox = { x: 27, y: 8, width: 25, height: 7 };

const carve = (seed: number, box: MazeBox = BOX) => {
	const rng = toRng(toRngState(seed));
	return carveMaze((range) => rollRogue(rng, range), box);
};

describe("carveMaze", () => {
	it("digs every maze point (even offsets up to r_max) and only inside its reach", () => {
		for (let seed = 1; seed <= 30; seed++) {
			const tiles = carve(seed);
			const keys = new Set(tiles.map((tile) => `${tile.x},${tile.y}`));
			for (let offsetY = 0; offsetY <= BOX.height; offsetY += 2) {
				for (let offsetX = 0; offsetX <= BOX.width; offsetX += 2) {
					expect(keys.has(`${BOX.x + offsetX},${BOX.y + offsetY}`)).toBe(true);
				}
			}
			for (const tile of tiles) {
				expect(tile.x - BOX.x).toBeGreaterThanOrEqual(0);
				expect(tile.x - BOX.x).toBeLessThanOrEqual(BOX.width);
				expect(tile.y - BOX.y).toBeGreaterThanOrEqual(0);
				expect(tile.y - BOX.y).toBeLessThanOrEqual(BOX.height);
			}
			expect(keys.size).toBe(tiles.length); /* no tile twice */
		}
	});

	it("is one tree: each point but the first opened by exactly one tile between", () => {
		/* 13 x 4 points, joined by 51 tiles between: 103 tiles, no loops */
		const points =
			(Math.floor(BOX.width / 2) + 1) * (Math.floor(BOX.height / 2) + 1);
		for (let seed = 1; seed <= 30; seed++) {
			expect(carve(seed)).toHaveLength(points * 2 - 1);
		}
	});

	it("is the same maze for the same rolls, and another for others", () => {
		expect(carve(7)).toEqual(carve(7));
		expect(carve(7)).not.toEqual(carve(8));
	});
});
