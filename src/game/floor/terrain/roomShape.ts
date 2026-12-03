import { encodePointKey } from "../../../pointkey.ts";

export type TestPositionCallback = (x: number, y: number) => boolean;

/** A room's floor rectangle (x1..x2, y1..y2; its walls lie one tile outside) and its door tiles, keyed by encodePointKey. */
export interface Room {
	readonly kind: "room";
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	doors: Record<string, number>;
	/** ISDARK — rolled with the room (levelRooms.ts). */
	readonly dark: boolean;
	/** ISMAZE: x1..y2 is the inside of its box, passages and rock; it has no doors. */
	readonly maze: boolean;
}

export const addDoor = (room: Room, x: number, y: number): void => {
	room.doors[encodePointKey(x, y)] = 1;
};

/** Marks every open tile of the room's wall ring as a door. */
export const addDoors = (
	room: Room,
	isWallCallback: TestPositionCallback,
): void => {
	const left = room.x1 - 1;
	const right = room.x2 + 1;
	const top = room.y1 - 1;
	const bottom = room.y2 + 1;

	for (let x = left; x <= right; x++) {
		for (let y = top; y <= bottom; y++) {
			if (x !== left && x !== right && y !== top && y !== bottom) {
				continue;
			}
			if (isWallCallback(x, y)) {
				continue;
			}
			addDoor(room, x, y);
		}
	}
};
