import { describe, expect, it } from "vitest";
import { createRng, type Rng } from "../../rng.js";
import { MAX_TRAPS_PER_FLOOR } from "../balance.js";
import { TRAP_KIND_VALUES } from "../events.js";
import type { Position } from "../state.js";
import { drawFloorTraps } from "./traps.js";

/** Every roll lands: getUniformInt returns its lower bound. */
const createAlwaysLowRng = (): Rng => ({
	...createRng(1),
	getUniformInt: (lowerBound, _upperBound) => lowerBound,
});

/** Every roll is as high as it goes. */
const createAlwaysHighRng = (): Rng => ({
	...createRng(1),
	getUniformInt: (_lowerBound, upperBound) => upperBound,
});

/** A tile drawer handing out a row of free tiles in order (stands in for drawRoomFloorTile). */
const drawFromRow = (size: number): (() => Position | undefined) => {
	const tiles = Array.from({ length: size }, (_, index) => ({
		x: index,
		y: 0,
	}));
	return () => tiles.shift();
};

describe("drawFloorTraps", () => {
	it("floor N has an N-in-10 chance of traps — none at all on a failed roll", () => {
		/* rnd(10) at its highest, 9, is not below floor 9 */
		expect(drawFloorTraps(createAlwaysHighRng(), 9, drawFromRow(100))).toEqual(
			[],
		);
		/* but floor 10 always has some */
		expect(
			drawFloorTraps(createAlwaysHighRng(), 10, drawFromRow(100)).length,
		).toBeGreaterThan(0);
	});

	it("places rnd(floor / 4) + 1 traps, at most MAX_TRAPS_PER_FLOOR, all hidden", () => {
		const fewest = drawFloorTraps(createAlwaysLowRng(), 8, drawFromRow(100));
		expect(fewest).toHaveLength(1);
		expect(fewest.every((trap) => !trap.seen)).toBe(true);
		/* floor 12, every roll high: rnd(3) = 2, so 3 traps */
		expect(
			drawFloorTraps(createAlwaysHighRng(), 12, drawFromRow(100)),
		).toHaveLength(3);
		expect(
			drawFloorTraps(createAlwaysHighRng(), 80, drawFromRow(100)),
		).toHaveLength(MAX_TRAPS_PER_FLOOR);
	});

	it("over many floors, every one of the eight kinds turns up", () => {
		const rng = createRng(3);
		const seen = new Set<string>();
		for (let attempt = 0; attempt < 200; attempt++) {
			for (const trap of drawFloorTraps(rng, 20, drawFromRow(100))) {
				seen.add(trap.kind);
			}
		}
		expect([...seen].sort()).toEqual([...TRAP_KIND_VALUES].sort());
	});

	it("puts each trap on the tile drawn for it, and skips one that gets no tile", () => {
		const placed = drawFloorTraps(createAlwaysHighRng(), 12, drawFromRow(2));
		expect(placed.map((trap) => trap.x)).toEqual([0, 1]);
		expect(drawFloorTraps(createAlwaysHighRng(), 40, () => undefined)).toEqual(
			[],
		);
	});
});
