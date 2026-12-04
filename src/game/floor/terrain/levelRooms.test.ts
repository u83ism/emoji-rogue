import { describe, expect, it } from "vitest";
import { toRng, toRngState } from "../../../rng.ts";
import { drawLevelRooms, LEVEL_CELLS } from "./levelRooms.ts";

const SEEDS = Array.from({ length: 300 }, (_, index) => index * 7919 + 1);

describe("drawLevelRooms", () => {
	it("keeps every room, walls included, inside its own cell of a 40x21 map", () => {
		/* cells: columns 1-13, 14-26, 27-39; rows 0..6, 7..13, 14..20 */
		for (const seed of SEEDS) {
			const rooms = drawLevelRooms(toRng(toRngState(seed)), 40, 21, 1);
			expect(rooms).toHaveLength(LEVEL_CELLS);
			rooms.forEach((room, index) => {
				const left = (index % 3) * 13 + 1;
				const top = Math.floor(index / 3) * 7;
				const right = room.gone ? room.x : room.x + room.width - 1;
				const bottom = room.gone ? room.y : room.y + room.height - 1;
				expect(room.x).toBeGreaterThanOrEqual(left);
				/* never on the first row, Rogue's message line */
				expect(room.y).toBeGreaterThanOrEqual(Math.max(top, 1));
				/* the cell's last line stays blank for passages */
				expect(right).toBeLessThanOrEqual(left + 11);
				expect(bottom).toBeLessThanOrEqual(top + 5);
				/* nor on the last, Rogue's status line */
				expect(bottom).toBeLessThanOrEqual(21 - 2);
			});
		}
	});

	it("makes rooms 2 to 10 wide and 2 to 4 tall inside", () => {
		for (const seed of SEEDS) {
			for (const room of drawLevelRooms(toRng(toRngState(seed)), 40, 20, 1)) {
				if (room.gone) continue;
				expect(room.width - 2).toBeGreaterThanOrEqual(2);
				expect(room.width - 2).toBeLessThanOrEqual(10);
				expect(room.height - 2).toBeGreaterThanOrEqual(2);
				expect(room.height - 2).toBeLessThanOrEqual(4);
			}
		}
	});

	it("leaves 0 to 3 rooms gone, each of the four counts occurring", () => {
		const goneCounts = new Set(
			SEEDS.map(
				(seed) =>
					drawLevelRooms(toRng(toRngState(seed)), 40, 20, 1).filter(
						(room) => room.gone,
					).length,
			),
		);
		expect([...goneCounts].sort()).toEqual([0, 1, 2, 3]);
	});

	it("rejects a map too small for a room in every cell", () => {
		expect(() => drawLevelRooms(toRng(toRngState(1)), 20, 12, 1)).toThrow();
		expect(() => drawLevelRooms(toRng(toRngState(1)), 11, 20, 1)).toThrow();
		expect(() => drawLevelRooms(toRng(toRngState(1)), 40, 17, 1)).toThrow();
		/* the smallest that always ends: seeds across the range */
		for (let seed = 1; seed <= 200; seed++) {
			expect(() =>
				drawLevelRooms(toRng(toRngState(seed)), 12, 18, 1),
			).not.toThrow();
		}
	});
});

describe("dark rooms and maze rooms", () => {
	const deepFloors = (floor: number) =>
		SEEDS.flatMap((seed) =>
			drawLevelRooms(toRng(toRngState(seed)), 80, 24, floor),
		).filter((room) => !room.gone);

	it("are never rolled on the first floor (rnd(10) < level - 1)", () => {
		const rooms = deepFloors(1);
		expect(rooms.some((room) => room.dark || room.maze)).toBe(false);
	});

	it("from floor 11 every room is dark, and one in fifteen of them a maze instead", () => {
		const rooms = deepFloors(11);
		const mazes = rooms.filter((room) => room.maze).length;
		expect(rooms.every((room) => room.dark || room.maze)).toBe(true);
		/* about 1/15 of ~2,250 rooms, 150 */
		expect(mazes / rooms.length).toBeGreaterThan(1 / 15 - 0.02);
		expect(mazes / rooms.length).toBeLessThan(1 / 15 + 0.02);
	});

	it("a maze fills its whole cell, off the message line and the map's first column", () => {
		for (const seed of SEEDS) {
			drawLevelRooms(toRng(toRngState(seed)), 80, 24, 20).forEach(
				(room, index) => {
					if (!room.maze) return;
					expect(room.dark).toBe(false); /* its flags are ISMAZE alone */
					expect(room.width).toBe(25);
					expect(room.x).toBe((index % 3) * 26 + 1);
					expect(room.mazeTiles.every((tile) => tile.x >= 1)).toBe(true);
					expect(room.y).toBe(index < 3 ? 1 : Math.floor(index / 3) * 8);
					expect(room.height).toBe(index < 3 ? 6 : 7);
					expect(room.mazeTiles.length).toBeGreaterThan(0);
				},
			);
		}
	});
});
