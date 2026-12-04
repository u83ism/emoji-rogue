import { describe, expect, it } from "vitest";
import { toRng, toRngState } from "../../../rng.ts";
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
	const rng = toRng(toRngState(seed));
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

	/* one expect over the collected misses: an expect per tile made ~290k calls and timed out under a full run */
	it("keeps every passage tile on the map and out of every room's floor", () => {
		const misplaced = SEEDS.flatMap((seed) =>
			FLOORS.flatMap((floor) => {
				const { rooms, passages } = drawLevel(seed, floor);
				return passages
					.filter(
						(tile) =>
							tile.x < 0 ||
							tile.x >= WIDTH ||
							tile.y < 0 ||
							tile.y >= HEIGHT ||
							walledRooms(rooms).some((room) => isInside(room, tile)),
					)
					.map((tile) => ({ seed, floor, tile }));
			}),
		);
		expect(misplaced).toEqual([]);
	});

	it("gives every walled room at least one door", () => {
		const doorless = SEEDS.flatMap((seed) =>
			FLOORS.flatMap((floor) => {
				const { rooms, passages } = drawLevel(seed, floor);
				return walledRooms(rooms)
					.filter((room) => !passages.some((tile) => isOnWall(room, tile)))
					.map((room) => ({ seed, floor, room }));
			}),
		);
		expect(doorless).toEqual([]);
	});
});
