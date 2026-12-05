import { describe, expect, it } from "vitest";
import { type Rng, toRng, toRngState } from "../../rng.ts";
import { ITEM_DRAW_ATTEMPTS_PER_FLOOR } from "../balance.ts";
import type { Position } from "../state.ts";
import { drawFloorItems } from "./items.ts";
import { ITEM_KIND_WEIGHTS } from "./spawnTable.ts";

// Scripted rngs: every roll either always lands (the lower bound) or never
// does (the upper bound), so no test hunts for seeds.

/** Every roll lands: drawInt returns its lower bound (0 < any chance, the first table entry). */
const createAlwaysHitRng = (): Rng => ({
	...toRng(toRngState(1)),
	drawInt: (lowerBound, _upperBound) => lowerBound,
});

/** Every roll misses: drawInt returns its upper bound (99 is no chance). */
const createAlwaysMissRng = (): Rng => ({
	...toRng(toRngState(1)),
	drawInt: (_lowerBound, upperBound) => upperBound,
});

/** A tile drawer handing out a row of free tiles in order (stands in for drawRoomFloorTile). */
const drawFromPool = (size: number): (() => Position | undefined) => {
	const tiles: Position[] = Array.from({ length: size }, (_, index) => ({
		x: index,
		y: 0,
	}));
	return () => tiles.shift();
};

describe("drawFloorItems", () => {
	it("makes ITEM_DRAW_ATTEMPTS_PER_FLOOR items when every 36% roll lands — the first category's first kind", () => {
		const drawn = drawFloorItems(
			drawFromPool(100),
			createAlwaysHitRng(),
			1,
			0,
			true,
		);
		expect(drawn.items).toHaveLength(ITEM_DRAW_ATTEMPTS_PER_FLOOR);
		expect(drawn.items.every((item) => item.kind === "confusion-potion")).toBe(
			true,
		);
		/* no food this floor: the drought counter goes up by one */
		expect(drawn.floorsWithoutFood).toBe(1);
	});

	it("makes nothing — not even a healing potion — when every roll misses", () => {
		const drawn = drawFloorItems(
			drawFromPool(100),
			createAlwaysMissRng(),
			1,
			0,
			true,
		);
		expect(drawn.items).toEqual([]);
	});

	it("after more than 3 floors without food, the next item is food for sure, and the counter resets", () => {
		const drawn = drawFloorItems(
			drawFromPool(100),
			createAlwaysHitRng(),
			1,
			3,
			true,
		);
		expect(drawn.items[0]?.kind).toBe("food-ration");
		expect(
			drawn.items.slice(1).every((item) => item.kind !== "food-ration"),
		).toBe(true);
		expect(drawn.floorsWithoutFood).toBe(0);
	});

	it("climbing back with the amulet places no items, but the drought still counts", () => {
		const drawn = drawFloorItems(
			drawFromPool(100),
			createAlwaysHitRng(),
			1,
			0,
			false,
		);
		expect(drawn.items).toEqual([]);
		expect(drawn.floorsWithoutFood).toBe(1);
	});

	it("over many floors, the categories come out at about original Rogue's weights", () => {
		const rng = toRng(toRngState(7));
		const counts = new Map<string, number>();
		let total = 0;
		for (let floor = 0; floor < 600; floor++) {
			const drawn = drawFloorItems(drawFromPool(100), rng, 1, 0, true);
			for (const item of drawn.items) {
				const category = Object.entries(ITEM_KIND_WEIGHTS).find(([, kinds]) =>
					kinds.some((entry) => entry.kind === item.kind),
				)?.[0];
				counts.set(category ?? "?", (counts.get(category ?? "?") ?? 0) + 1);
				total += 1;
			}
		}
		/* 9 attempts x 36% = 3.24 items a floor */
		expect(total / 600).toBeGreaterThan(3);
		expect(total / 600).toBeLessThan(3.5);
		expect((counts.get("scroll") ?? 0) / total).toBeCloseTo(0.36, 1);
		expect((counts.get("potion") ?? 0) / total).toBeCloseTo(0.26, 1);
	});

	it("puts each item on the tile drawn for it, and leaves out one that gets no tile", () => {
		const drawn = drawFloorItems(
			drawFromPool(2),
			createAlwaysHitRng(),
			1,
			0,
			true,
		);
		expect(drawn.items.map((item) => item.x)).toEqual([0, 1]);
		const none = drawFloorItems(
			() => undefined,
			createAlwaysHitRng(),
			1,
			0,
			true,
		);
		expect(none.items).toEqual([]);
	});
});
