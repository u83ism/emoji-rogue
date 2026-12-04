import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../initialState.ts";
import { deriveUseLightWandState } from "./lightWand.ts";

describe("deriveUseLightWandState", () => {
	it("lights a dark room for good, or only glows in a corridor", () => {
		const arena = buildArenaGameState(9, 5, 1);
		const dark = {
			...arena,
			rooms: [{ x1: 1, y1: 1, x2: 7, y2: 3, dark: true, maze: false }],
		};
		const lit = deriveUseLightWandState(dark, "north");
		expect(lit.rooms[0]?.dark).toBe(false);
		expect(lit.events.at(-1)?.type).toBe("room-lit");
		/* the whole room is seen now */
		expect(lit.explored[7]?.[3]).toBe(true);
		const corridor = deriveUseLightWandState({ ...arena, rooms: [] }, "north");
		expect(corridor.events.at(-1)?.type).toBe("corridor-glowed");
		expect(deriveUseLightWandState(dark, undefined)).toBe(dark);
	});

	it("draws a whole maze once — every passage remembered from then on", () => {
		const arena = buildArenaGameState(15, 9, 1);
		const maze = {
			...arena,
			explored: arena.explored.map((column) => column.map(() => false)),
			rooms: [{ x1: 4, y1: 2, x2: 10, y2: 6, dark: false, maze: true }],
		};
		const lit = deriveUseLightWandState(maze, "north");
		expect(lit.explored[3]?.[1]).toBe(true);
		expect(lit.explored[11]?.[7]).toBe(true);
		expect(lit.explored[13]?.[4]).toBe(false);
	});
});
