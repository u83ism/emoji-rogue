import { describe, expect, it } from "vitest";
import { toRng, toRngState } from "../../rng.ts";
import { calculateGoldAmountMax, GOLD_AMOUNT_MIN } from "../balance.ts";
import { buildFloorLayout } from "./layout.ts";
import { isInsideRoom } from "./spawnPool.ts";
import type { Room } from "./terrain/roomShape.ts";

// Layout-level tests only. Per-kind spawn behavior is covered
// deterministically in floorEnemies.test.ts / floorItems.test.ts, and the
// full real-seed integration (nothing overlaps, everything on floor tiles)
// in floor.test.ts's deriveDescentState suite.

describe("buildFloorLayout", () => {
	it("is deterministic: the same rng state produces the same layout", () => {
		const first = buildFloorLayout(
			40,
			20,
			toRng(toRngState(7)),
			1,
			false,
			1,
			0,
			true,
		);
		const second = buildFloorLayout(
			40,
			20,
			toRng(toRngState(7)),
			1,
			false,
			1,
			0,
			true,
		);
		expect(second).toEqual(first);
	});

	it("places the player and the staircase on floor tiles", () => {
		const layout = buildFloorLayout(
			40,
			20,
			toRng(toRngState(7)),
			1,
			false,
			1,
			0,
			true,
		);
		expect(layout.terrain[layout.player.x]?.[layout.player.y]).toBe(0);
		expect(layout.terrain[layout.stairs.x]?.[layout.stairs.y]).toBe(0);
	});

	it("places the amulet on a floor tile only when told to, with a staircase either way", () => {
		const plain = buildFloorLayout(
			40,
			20,
			toRng(toRngState(7)),
			2,
			false,
			1,
			0,
			true,
		);
		expect(plain.amulet).toBeUndefined();

		const withAmulet = buildFloorLayout(
			40,
			20,
			toRng(toRngState(7)),
			30,
			true,
			1,
			0,
			true,
		);
		expect(withAmulet.amulet).not.toBeUndefined();
		if (withAmulet.amulet !== undefined) {
			expect(
				withAmulet.terrain[withAmulet.amulet.x]?.[withAmulet.amulet.y],
			).toBe(0);
		}
		expect(withAmulet.terrain[withAmulet.stairs.x]?.[withAmulet.stairs.y]).toBe(
			0,
		);
	});

	it("puts the items, the amulet, the traps and the staircase inside rooms — original Rogue's find_floor(), never a corridor or a doorway", () => {
		let things = 0;
		for (let seed = 1; seed <= 40; seed++) {
			const layout = buildFloorLayout(
				80,
				24,
				toRng(toRngState(seed)),
				30,
				true,
				1,
				0,
				true,
			);
			const placed = [
				...layout.items,
				...layout.traps,
				layout.stairs,
				...(layout.amulet === undefined ? [] : [layout.amulet]),
			];
			for (const thing of placed) {
				expect(layout.rooms.some((room) => isInsideRoom(room, thing))).toBe(
					true,
				);
			}
			things += placed.length;
		}
		expect(things).toBeGreaterThan(40 * 3);
	});

	it("may put the staircase right next to a doorway, as original Rogue does", () => {
		const isNextToDoor = (
			layout: ReturnType<typeof buildFloorLayout>,
		): boolean =>
			layout.rooms.some((room) =>
				Object.keys(room.doors).some((key) => {
					const [doorX = 0, doorY = 0] = key.split(",").map(Number);
					return (
						Math.abs(doorX - layout.stairs.x) <= 1 &&
						Math.abs(doorY - layout.stairs.y) <= 1
					);
				}),
			);
		let nextToDoor = 0;
		for (let seed = 1; seed <= 200; seed++) {
			if (
				isNextToDoor(
					buildFloorLayout(
						80,
						24,
						toRng(toRngState(seed)),
						2,
						false,
						1,
						0,
						true,
					),
				)
			) {
				nextToDoor += 1;
			}
		}
		expect(nextToDoor).toBeGreaterThan(0);
	});

	it("puts gold only inside rooms, sized for the floor, and none at all when told not to", () => {
		let pileCount = 0;
		for (let seed = 1; seed <= 15; seed++) {
			const layout = buildFloorLayout(
				40,
				20,
				toRng(toRngState(seed)),
				4,
				false,
				1,
				0,
				true,
			);
			for (const pile of layout.goldPiles) {
				expect(layout.rooms.some((room) => isInsideRoom(room, pile))).toBe(
					true,
				);
				expect(pile.amount).toBeGreaterThanOrEqual(GOLD_AMOUNT_MIN);
				expect(pile.amount).toBeLessThanOrEqual(calculateGoldAmountMax(4));
			}
			expect(layout.goldPiles.length).toBeLessThanOrEqual(layout.rooms.length);
			pileCount += layout.goldPiles.length;

			const bare = buildFloorLayout(
				40,
				20,
				toRng(toRngState(seed)),
				4,
				false,
				1,
				0,
				false,
			);
			expect(bare.goldPiles).toEqual([]);
		}
		expect(pileCount).toBeGreaterThan(0);
	});
});

describe("rooms one tile thick", () => {
	it("never count as rooms — on the game's 40x20 map they are corridors to the eye", () => {
		for (let seed = 1; seed <= 50; seed++) {
			const layout = buildFloorLayout(
				40,
				20,
				toRng(toRngState(seed)),
				1,
				false,
				1,
				0,
				true,
			);
			for (const room of layout.dungeonRooms) {
				expect(room.x2).toBeGreaterThan(room.x1);
				expect(room.y2).toBeGreaterThan(room.y1);
			}
		}
	});
});

describe("maze rooms", () => {
	const inBox = (room: Room, x: number, y: number): boolean =>
		x >= room.x1 - 1 &&
		x <= room.x2 + 1 &&
		y >= room.y1 - 1 &&
		y <= room.y2 + 1;

	it("never hold a trap, and whatever lands in one stands on a passage", () => {
		let mazes = 0;
		let thingsInMazes = 0;
		for (let seed = 1; seed <= 300; seed++) {
			const layout = buildFloorLayout(
				80,
				24,
				toRng(toRngState(seed)),
				20,
				true,
				1,
				0,
				true,
			);
			const mazeRooms = layout.rooms.filter((room) => room.maze);
			mazes += mazeRooms.length;
			for (const room of mazeRooms) {
				for (const trap of layout.traps) {
					expect(inBox(room, trap.x, trap.y)).toBe(false);
				}
				const things = [
					layout.player,
					layout.stairs,
					...layout.items,
					...layout.enemies,
					...layout.goldPiles,
				].filter((thing) => inBox(room, thing.x, thing.y));
				for (const thing of things) {
					expect(layout.terrain[thing.x]?.[thing.y]).toBe(0);
				}
				thingsInMazes += things.length;
			}
			expect(layout.dungeonRooms.filter((room) => room.maze).length).toBe(
				mazeRooms.length,
			);
		}
		expect(mazes).toBeGreaterThan(50);
		expect(thingsInMazes).toBeGreaterThan(0);
	});
});
