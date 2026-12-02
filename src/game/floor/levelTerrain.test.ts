import { describe, expect, it } from "vitest";
import type { Room } from "../../map/features.js";
import { decodePointKey } from "../../pointkey.js";
import { createRng } from "../../rng.js";
import { drawLevelTerrain } from "./levelTerrain.js";

const WIDTH = 40;
const HEIGHT = 20;
const SEEDS = Array.from({ length: 300 }, (_, index) => index * 7919 + 1);

const isOpen = (
	terrain: readonly (readonly number[])[],
	x: number,
	y: number,
) => terrain[x]?.[y] === 0;

const countOpenTiles = (terrain: readonly (readonly number[])[]): number =>
	terrain.flat().filter((tile) => tile === 0).length;

const countReachable = (terrain: readonly (readonly number[])[]): number => {
	const start = terrain
		.flatMap((column, x) => column.map((tile, y) => ({ tile, x, y })))
		.find(({ tile }) => tile === 0);
	if (start === undefined) return 0;
	const seen = new Set([`${start.x},${start.y}`]);
	const queue = [start];
	for (let index = 0; index < queue.length; index++) {
		const tile = queue[index];
		if (tile === undefined) break;
		for (const [deltaX, deltaY] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
		] as const) {
			const next = { tile: 0, x: tile.x + deltaX, y: tile.y + deltaY };
			const key = `${next.x},${next.y}`;
			if (isOpen(terrain, next.x, next.y) && !seen.has(key)) {
				seen.add(key);
				queue.push(next);
			}
		}
	}
	return seen.size;
};

const isCorner = (room: Room, x: number, y: number): boolean =>
	(x === room.x1 - 1 || x === room.x2 + 1) &&
	(y === room.y1 - 1 || y === room.y2 + 1);

describe("drawLevelTerrain", () => {
	it("connects every open tile", () => {
		for (const seed of SEEDS) {
			const { terrain } = drawLevelTerrain(createRng(seed), WIDTH, HEIGHT);
			expect(countReachable(terrain)).toBe(countOpenTiles(terrain));
		}
	});

	it("never opens a room's corner nor two neighbouring tiles of its wall", () => {
		/* the 2026-12-01 report: a passage ran down a room's wall line,
		 * opening three wall tiles in a row, one of them a corner */
		for (const seed of SEEDS) {
			const { rooms } = drawLevelTerrain(createRng(seed), WIDTH, HEIGHT);
			for (const room of rooms) {
				const doors = Object.keys(room.doors).map(decodePointKey);
				for (const [x, y] of doors) {
					expect(isCorner(room, x, y)).toBe(false);
					const touching = doors.filter(
						([otherX, otherY]) =>
							Math.abs(otherX - x) + Math.abs(otherY - y) === 1,
					);
					expect(touching).toEqual([]);
				}
			}
		}
	});

	it("leaves the first and last rows (Rogue's message and status lines) rock, so a passage next to them has a wall drawn beyond it", () => {
		for (const seed of SEEDS) {
			const { terrain } = drawLevelTerrain(createRng(seed), 80, 24);
			for (const column of terrain) {
				expect(column[0]).toBe(1);
				expect(column[23]).toBe(1);
			}
		}
	});

	it("is deterministic for a seed", () => {
		expect(drawLevelTerrain(createRng(42), WIDTH, HEIGHT)).toEqual(
			drawLevelTerrain(createRng(42), WIDTH, HEIGHT),
		);
	});

	it("gives every real room at least one doorway", () => {
		for (const seed of SEEDS) {
			const { rooms } = drawLevelTerrain(createRng(seed), WIDTH, HEIGHT);
			expect(rooms.length).toBeGreaterThanOrEqual(6);
			for (const room of rooms) {
				expect(Object.keys(room.doors).length).toBeGreaterThan(0);
			}
		}
	});
});
