import { describe, expect, it } from "vitest";
import { createRng } from "../../../rng.ts";
import type { Position } from "../../state.ts";
import { drawLevelPassages } from "./levelPassages.ts";
import { drawLevelRooms, type PlannedRoom } from "./levelRooms.ts";

const WIDTH = 80;
const HEIGHT = 24;
const SEEDS = Array.from({ length: 100 }, (_, index) => index * 7919 + 1);
const FLOORS = [1, 10];

const drawLevel = (
	seed: number,
	floor: number,
): {
	readonly rooms: readonly PlannedRoom[];
	readonly passages: readonly Position[];
} => {
	const rng = createRng(seed);
	const rooms = drawLevelRooms(rng, WIDTH, HEIGHT, floor);
	return { rooms, passages: drawLevelPassages(rng, rooms) };
};

const isInside = (room: PlannedRoom, tile: Position): boolean =>
	tile.x > room.x &&
	tile.x < room.x + room.width - 1 &&
	tile.y > room.y &&
	tile.y < room.y + room.height - 1;

const isOnWall = (room: PlannedRoom, tile: Position): boolean =>
	tile.x >= room.x &&
	tile.x <= room.x + room.width - 1 &&
	tile.y >= room.y &&
	tile.y <= room.y + room.height - 1 &&
	!isInside(room, tile);

const walledRooms = (rooms: readonly PlannedRoom[]): readonly PlannedRoom[] =>
	rooms.filter((room) => !room.gone && !room.maze);

describe("drawLevelPassages", () => {
	it("is deterministic for the same rng", () => {
		expect(drawLevel(42, 1)).toEqual(drawLevel(42, 1));
	});

	it("keeps every passage tile on the map and out of every room's floor", () => {
		for (const seed of SEEDS) {
			for (const floor of FLOORS) {
				const { rooms, passages } = drawLevel(seed, floor);
				for (const tile of passages) {
					expect(tile.x).toBeGreaterThanOrEqual(0);
					expect(tile.x).toBeLessThan(WIDTH);
					expect(tile.y).toBeGreaterThanOrEqual(0);
					expect(tile.y).toBeLessThan(HEIGHT);
					for (const room of walledRooms(rooms)) {
						expect(isInside(room, tile)).toBe(false);
					}
				}
			}
		}
	});

	it("gives every walled room at least one door", () => {
		for (const seed of SEEDS) {
			for (const floor of FLOORS) {
				const { rooms, passages } = drawLevel(seed, floor);
				for (const room of walledRooms(rooms)) {
					expect(passages.some((tile) => isOnWall(room, tile))).toBe(true);
				}
			}
		}
	});
});
