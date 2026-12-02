import { at } from "../../indexing.js";
import type { Room } from "../../map/features.js";
import { decodePointKey, encodePointKey } from "../../pointkey.js";
import type { Rng } from "../../rng.js";
import type { GameState, Position } from "../state.js";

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

/** Within one tile (Chebyshev) of any of the room's door tiles. */
const isNearDoor = (room: Room, position: Position): boolean =>
	Object.keys(room.doors).some((doorKey) => {
		const [doorX, doorY] = decodePointKey(doorKey);
		return (
			Math.abs(doorX - position.x) <= 1 && Math.abs(doorY - position.y) <= 1
		);
	});

/**
 * Whether `position` lies inside some room's interior AND away from that
 * room's doorways — a tile the player can always walk around. Stairs and
 * traps are restricted to such tiles (2026-07-18 playtest feedback): stepping
 * on stairs descends immediately and traps are invisible, so either of them
 * on a corridor or doorway tile is unavoidable and can physically block
 * exploration.
 */
export const isRoomTileAwayFromDoors = (
	rooms: readonly Room[],
	position: Position,
): boolean =>
	rooms.some(
		(room) => isInsideRoom(room, position) && !isNearDoor(room, position),
	);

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
): Position => {
	for (let attempt = 0; attempt < PLAYER_START_ATTEMPTS; attempt++) {
		const room = at(rooms, rng.getUniformInt(0, rooms.length - 1));
		const position = {
			x: rng.getUniformInt(room.x1, room.x2),
			y: rng.getUniformInt(room.y1, room.y2),
		};
		if (!occupied.has(encodePointKey(position.x, position.y))) {
			return position;
		}
	}
	throw new Error("drawPlayerStart: no free tile in any room");
};
