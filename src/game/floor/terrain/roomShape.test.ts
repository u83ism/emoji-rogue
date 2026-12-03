import { describe, expect, it } from "vitest";
import { encodePointKey } from "../../../pointkey.ts";
import { addDoor, addDoors, type Room } from "./roomShape.ts";

/** A 2x3 floor (x 5..6, y 5..7) — its wall ring is x 4 and 7, y 4 and 8. */
const buildRoom = (): Room => ({
	kind: "room",
	x1: 5,
	y1: 5,
	x2: 6,
	y2: 7,
	doors: {},
	dark: false,
	maze: false,
});

describe("addDoor", () => {
	it("marks one tile as a door", () => {
		const room = buildRoom();
		addDoor(room, 4, 6);
		expect(room.doors).toEqual({ [encodePointKey(4, 6)]: 1 });
	});
});

describe("addDoors", () => {
	it("marks every open tile of the wall ring, and only the ring", () => {
		const room = buildRoom();
		const openings = new Set([encodePointKey(4, 6), encodePointKey(6, 8)]);
		/* the inside is open too, but it is not on the ring */
		addDoors(
			room,
			(x, y) =>
				!openings.has(encodePointKey(x, y)) &&
				!(x >= 5 && x <= 6 && y >= 5 && y <= 7),
		);
		expect(Object.keys(room.doors).sort()).toEqual([...openings].sort());
	});

	it("marks nothing in a closed ring", () => {
		const room = buildRoom();
		addDoors(room, () => true);
		expect(room.doors).toEqual({});
	});
});
