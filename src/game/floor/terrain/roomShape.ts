import { encodePointKey } from "../../../pointkey.ts";

/** A room's floor rectangle (x1..x2, y1..y2; its walls lie one tile outside) and its door tiles, keyed by encodePointKey. */
export interface Room {
	readonly kind: "room";
	readonly x1: number;
	readonly y1: number;
	readonly x2: number;
	readonly y2: number;
	readonly doors: Readonly<Record<string, number>>;
	/** ISDARK — rolled with the room (levelRooms.ts). */
	readonly dark: boolean;
	/** ISMAZE: x1..y2 is the inside of its box, passages and rock; it has no doors. */
	readonly maze: boolean;
}

/**
 * The doors of a room with floor `bounds`: every open tile of the wall ring
 * one tile outside it, column by column (the order hiddenTiles.ts rolls
 * secret doors in).
 */
export const buildRoomDoors = (
	bounds: Pick<Room, "x1" | "y1" | "x2" | "y2">,
	isWall: (x: number, y: number) => boolean,
): Readonly<Record<string, number>> => {
	const left = bounds.x1 - 1;
	const right = bounds.x2 + 1;
	const top = bounds.y1 - 1;
	const bottom = bounds.y2 + 1;
	const doors: Record<string, number> = {};
	for (let x = left; x <= right; x++) {
		for (let y = top; y <= bottom; y++) {
			const onRing = x === left || x === right || y === top || y === bottom;
			if (onRing && !isWall(x, y)) {
				doors[encodePointKey(x, y)] = 1;
			}
		}
	}
	return doors;
};
