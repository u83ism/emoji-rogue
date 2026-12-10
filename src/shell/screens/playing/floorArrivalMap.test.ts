import { describe, expect, it } from "vitest";
import {
	REMEMBERED_FLOOR_CELL,
	REMEMBERED_WALL_CELL,
	UNEXPLORED_CELL,
} from "../../../game/emoji/glyphs.ts";
import type { Cell } from "../../../renderer/index.ts";
import { buildIncomingGrid, mixColor } from "./floorArrivalMap.ts";

const WALL: Cell = { glyph: "🧱" };
const FLOOR: Cell = { glyph: "🟫" };
const PLAYER: Cell = { glyph: "🧑" };

/** Unexplored on the left; a shown 2 × 2 corner of a room on the right. */
const GRID: readonly (readonly Cell[])[] = [
	[UNEXPLORED_CELL, WALL, WALL],
	[UNEXPLORED_CELL, WALL, PLAYER],
];

describe("mixColor", () => {
	it("goes from one color to the other", () => {
		expect(mixColor("#000000", "#ff8040", 0)).toBe("#000000");
		expect(mixColor("#000000", "#ff8040", 1)).toBe("#ff8040");
		expect(mixColor("#000000", "#ff8040", 0.5)).toBe("#804020");
	});
});

describe("buildIncomingGrid", () => {
	it("first draws the shown tiles as shadows brightening from black, leaving the unexplored dark", () => {
		const start = buildIncomingGrid(GRID, 0);
		expect(start[0]?.[0]).toBe(UNEXPLORED_CELL);
		expect(start[0]?.[1]).toEqual({ glyph: "　", bg: "#000000" });
		const lit = buildIncomingGrid(GRID, 0.49);
		expect(lit[0]?.[1]?.bg).not.toBe("#000000");
		expect(lit[0]?.[1]?.glyph).toBe("　");
	});

	it("gives walls the remembered wall's shadow and everything else the floor's", () => {
		const shadows = buildIncomingGrid(
			[[WALL, FLOOR, PLAYER]],
			0.5 - Number.EPSILON,
		);
		expect(shadows[0]?.[0]?.bg).toBe(REMEMBERED_WALL_CELL.bg);
		expect(shadows[0]?.[1]?.bg).toBe(REMEMBERED_FLOOR_CELL.bg);
		expect(shadows[0]?.[2]?.bg).toBe(REMEMBERED_FLOOR_CELL.bg);
	});

	it("then brings the emoji in from the top-left of what is shown to its bottom-right", () => {
		const midway = buildIncomingGrid(GRID, 0.75);
		/* the shown box's top-left is in; its bottom-right corner still a shadow */
		expect(midway[0]?.[1]).toBe(WALL);
		expect(midway[1]?.[2]?.glyph).toBe("　");
		expect(midway[1]?.[2]?.bg).toBe(REMEMBERED_FLOOR_CELL.bg);
		const almost = buildIncomingGrid(GRID, 0.999);
		expect(almost[1]?.[2]).toBe(PLAYER);
		expect(almost[0]?.[0]).toBe(UNEXPLORED_CELL);
	});

	it("draws a grid with nothing shown as it is", () => {
		const dark = [[UNEXPLORED_CELL, UNEXPLORED_CELL]];
		expect(buildIncomingGrid(dark, 0.8)).toEqual(dark);
	});
});
