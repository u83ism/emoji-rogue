import { describe, expect, it } from "vitest";
import {
	buildArenaColumns,
	buildEmptyColumns,
	buildUnexploredColumns,
	pickArenaStairs,
} from "./columns.ts";

describe("column builders", () => {
	it("buildEmptyColumns creates one empty column per x", () => {
		const columns = buildEmptyColumns(3);
		expect(columns).toEqual([[], [], []]);
	});

	it("buildUnexploredColumns creates a width×height all-false grid", () => {
		const columns = buildUnexploredColumns(2, 3);
		expect(columns).toEqual([
			[false, false, false],
			[false, false, false],
		]);
	});
});

describe("pickArenaStairs", () => {
	it("takes the bottom-right-most floor tile that is not the player's", () => {
		const columns = buildArenaColumns(5, 4);
		expect(pickArenaStairs(columns, { x: 1, y: 1 })).toEqual({ x: 3, y: 2 });
		expect(pickArenaStairs(columns, { x: 3, y: 2 })).toEqual({ x: 3, y: 1 });
	});

	it("falls back to the player's tile on a one-tile arena", () => {
		expect(pickArenaStairs(buildArenaColumns(3, 3), { x: 1, y: 1 })).toEqual({
			x: 1,
			y: 1,
		});
	});
});
