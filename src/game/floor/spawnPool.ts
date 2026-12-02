import { at } from "../../indexing.js";
import { encodePointKey } from "../../pointkey.js";
import type { Rng } from "../../rng.js";
import type { GameState, Position } from "../state.js";
import type { Room } from "./terrain/roomShape.js";

/** One random tile out of the pool, removed from it (no tile spawns twice). */
export const drawSpawnTile = (pool: Position[], rng: Rng): Position => {
	const index = rng.getUniformInt(0, pool.length - 1);
	const picked = at(pool, index);
	pool.splice(index, 1);
	return picked;
};

/**
 * Same as drawSpawnTile, but restricted to tiles satisfying `isEligible`.
 * Undefined when no pooled tile qualifies — consuming no rng in that case,
 * so callers can fall back without disturbing the seeded stream.
 */
export const drawSpawnTileWhere = (
	pool: Position[],
	rng: Rng,
	isEligible: (position: Position) => boolean,
): Position | undefined => {
	const eligibleIndexes = pool
		.map((_, index) => index)
		.filter((index) => isEligible(at(pool, index)));
	if (eligibleIndexes.length === 0) {
		return undefined;
	}
	const pickedIndex = at(
		eligibleIndexes,
		rng.getUniformInt(0, eligibleIndexes.length - 1),
	);
	const picked = at(pool, pickedIndex);
	pool.splice(pickedIndex, 1);
	return picked;
};

/** Whether `position` lies within the room's interior rectangle. */
export const isInsideRoom = (room: Room, position: Position): boolean =>
	position.x >= room.x1 &&
	position.x <= room.x2 &&
	position.y >= room.y1 &&
	position.y <= room.y2;

/* Original Rogue retries without limit; this many misses means no free room tile is left */
const ROOM_FLOOR_ATTEMPTS = 1000;

/**
 * Original Rogue's find_floor(NULL, …), which puts_things() (the items, the
 * amulet) and new_level() (the traps, the staircase) all use: a random room
 * (rnd_room), a random tile inside it (rnd_pos), retried while that tile is
 * taken — here, no longer in `pool` — then taken out of the pool. So these
 * never land in a corridor or a doorway, and a small room gets as many as a
 * big one. Undefined when ROOM_FLOOR_ATTEMPTS go by without a free tile.
 */
export const drawRoomFloorTile = (
	rooms: readonly Room[],
	pool: Position[],
	rng: Rng,
): Position | undefined => {
	if (rooms.length === 0) {
		return undefined;
	}
	for (let attempt = 0; attempt < ROOM_FLOOR_ATTEMPTS; attempt++) {
		const room = at(rooms, rng.getUniformInt(0, rooms.length - 1));
		const x = rng.getUniformInt(room.x1, room.x2);
		const y = rng.getUniformInt(room.y1, room.y2);
		const index = pool.findIndex((tile) => tile.x === x && tile.y === y);
		if (index !== -1) {
			const picked = at(pool, index);
			pool.splice(index, 1);
			return picked;
		}
	}
	return undefined;
};

/**
 * Every floor tile, for spawning the floor's things. The player is placed
 * after all of them (drawPlayerStart), as in original Rogue's new_level(),
 * so nothing here depends on where the player will stand — things may well
 * be in sight of the start, in the very room the player starts in.
 */
export const collectSpawnPool = (terrain: GameState["terrain"]): Position[] => {
	const tiles: Position[] = [];
	for (let x = 0; x < terrain.length; x++) {
		const column = terrain[x] ?? [];
		for (let y = 0; y < column.length; y++) {
			if (column[y] === 0) {
				tiles.push({ x, y });
			}
		}
	}
	return tiles;
};

/* Original Rogue retries without limit; a room's interior is never close to full, so this many misses means a broken layout */
const PLAYER_START_ATTEMPTS = 1000;

/**
 * Where the player starts a floor, chosen last as original Rogue's
 * new_level() does: a random room (rnd_room — any room really there), a
 * random tile inside it (rnd_pos), retried while a monster stands there or
 * the tile holds anything but bare floor (an item, gold, the stairs). A
 * hidden trap is bare floor to the eye, so the player may start on one, as
 * in the original.
 */
export const drawPlayerStart = (
	rooms: readonly Room[],
	rng: Rng,
	occupied: ReadonlySet<string>,
	terrain: readonly (readonly number[])[],
): Position => {
	for (let attempt = 0; attempt < PLAYER_START_ATTEMPTS; attempt++) {
		const room = at(rooms, rng.getUniformInt(0, rooms.length - 1));
		const position = {
			x: rng.getUniformInt(room.x1, room.x2),
			y: rng.getUniformInt(room.y1, room.y2),
		};
		/* a maze box holds rock between its passages */
		const isFloor = terrain[position.x]?.[position.y] === 0;
		if (isFloor && !occupied.has(encodePointKey(position.x, position.y))) {
			return position;
		}
	}
	throw new Error("drawPlayerStart: no free tile in any room");
};
