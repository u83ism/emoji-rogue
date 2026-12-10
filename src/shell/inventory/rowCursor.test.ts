import { describe, expect, it } from "vitest";
import { calculateRowCursor } from "./rowCursor.ts";

describe("calculateRowCursor", () => {
	it("moves one row up or down and stops at the ends", () => {
		expect(calculateRowCursor(0, "south", 3, 13)).toBe(1);
		expect(calculateRowCursor(2, "south", 3, 13)).toBe(2);
		expect(calculateRowCursor(0, "north", 3, 13)).toBe(0);
	});

	it("jumps a column left or right only when that column has a row", () => {
		expect(calculateRowCursor(2, "east", 20, 13)).toBe(15);
		/* the right column is shorter: land on its last row */
		expect(calculateRowCursor(10, "east", 20, 13)).toBe(19);
		expect(calculateRowCursor(15, "west", 20, 13)).toBe(2);
		expect(calculateRowCursor(2, "east", 5, 13)).toBe(2);
		expect(calculateRowCursor(2, "west", 20, 13)).toBe(2);
	});

	it("ignores diagonals and keys that are no direction", () => {
		expect(calculateRowCursor(1, "southeast", 5, 13)).toBe(1);
		expect(calculateRowCursor(1, undefined, 5, 13)).toBe(1);
	});
});
