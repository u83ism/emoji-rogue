import { describe, expect, it } from "vitest";
import { encodePointKey } from "../../../pointkey.ts";
import { buildRoomDoors } from "./roomShape.ts";

/** A 2x3 floor (x 5..6, y 5..7) — its wall ring is x 4 and 7, y 4 and 8. */
const BOUNDS = { x1: 5, y1: 5, x2: 6, y2: 7 };

describe("buildRoomDoors", () => {
	it("marks every open tile of the wall ring, and only the ring, column by column", () => {
		const openings = new Set([encodePointKey(6, 8), encodePointKey(4, 6)]);
		/* the inside is open too, but it is not on the ring */
		const doors = buildRoomDoors(
			BOUNDS,
			(x, y) =>
				!openings.has(encodePointKey(x, y)) &&
				!(x >= 5 && x <= 6 && y >= 5 && y <= 7),
		);
		expect(Object.keys(doors)).toEqual([
			encodePointKey(4, 6),
			encodePointKey(6, 8),
		]);
	});

	it("marks nothing in a closed ring", () => {
		expect(buildRoomDoors(BOUNDS, () => true)).toEqual({});
	});
});
