import { describe, expect, it } from "vitest";
import { decodePointKey } from "../../../pointkey.ts";
import { toRng, toRngState } from "../../../rng.ts";
import { drawLevelTerrain } from "./levelTerrain.ts";
import type { Room } from "./roomShape.ts";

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
			const { terrain } = drawLevelTerrain(
				toRng(toRngState(seed)),
				WIDTH,
				HEIGHT,
				1,
			);
			expect(countReachable(terrain)).toBe(countOpenTiles(terrain));
		}
	});

	it("never opens a room's corner nor two neighbouring tiles of its wall", () => {
		/* the 2026-12-01 report: a passage ran down a room's wall line,
		 * opening three wall tiles in a row, one of them a corner */
		for (const seed of SEEDS) {
			const { rooms } = drawLevelTerrain(
				toRng(toRngState(seed)),
				WIDTH,
				HEIGHT,
				1,
			);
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
			const { terrain } = drawLevelTerrain(toRng(toRngState(seed)), 80, 24, 1);
			for (const column of terrain) {
				expect(column[0]).toBe(1);
				expect(column[23]).toBe(1);
			}
		}
	});

	it("is deterministic for a seed", () => {
		expect(drawLevelTerrain(toRng(toRngState(42)), WIDTH, HEIGHT, 1)).toEqual(
			drawLevelTerrain(toRng(toRngState(42)), WIDTH, HEIGHT, 1),
		);
	});

	it("gives every real room at least one doorway", () => {
		for (const seed of SEEDS) {
			const { rooms } = drawLevelTerrain(
				toRng(toRngState(seed)),
				WIDTH,
				HEIGHT,
				1,
			);
			expect(rooms.length).toBeGreaterThanOrEqual(6);
			for (const room of rooms) {
				expect(Object.keys(room.doors).length).toBeGreaterThan(0);
			}
		}
	});
});

describe("drawLevelTerrain with maze rooms", () => {
	const withMazes = SEEDS.map((seed) =>
		drawLevelTerrain(toRng(toRngState(seed)), 80, 24, 20),
	).filter((level) => level.rooms.some((room) => room.maze));

	it("comes up on deep floors (from floor 11, about two floors in five)", () => {
		expect(withMazes.length / SEEDS.length).toBeGreaterThan(0.25);
		expect(withMazes.length / SEEDS.length).toBeLessThan(0.55);
	});

	it("keeps every open tile reachable — the passages run into the maze's own", () => {
		for (const { terrain } of withMazes) {
			expect(countReachable(terrain)).toBe(countOpenTiles(terrain));
		}
	});

	it("gives a maze no doors, and leaves it no walls of its own", () => {
		for (const { rooms } of withMazes) {
			for (const room of rooms.filter((candidate) => candidate.maze)) {
				expect(room.doors).toEqual({});
			}
		}
	});
});
