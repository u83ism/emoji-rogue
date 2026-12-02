import { describe, expect, it } from "vitest";
import { createRng } from "../../rng.js";
import { drawLevelRooms, LEVEL_CELLS } from "./levelRooms.js";

const SEEDS = Array.from({ length: 300 }, (_, index) => index * 7919 + 1);

describe("drawLevelRooms", () => {
	it("keeps every room, walls included, inside its own cell of a 40x21 map", () => {
		/* cells: columns 1-13, 14-26, 27-39; rows 0..6, 7..13, 14..20 */
		for (const seed of SEEDS) {
			const rooms = drawLevelRooms(createRng(seed), 40, 21);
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
			for (const room of drawLevelRooms(createRng(seed), 40, 20)) {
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
					drawLevelRooms(createRng(seed), 40, 20).filter((room) => room.gone)
						.length,
			),
		);
		expect([...goneCounts].sort()).toEqual([0, 1, 2, 3]);
	});

	it("rejects a map too small for a room in every cell", () => {
		expect(() => drawLevelRooms(createRng(1), 20, 12)).toThrow();
		expect(() => drawLevelRooms(createRng(1), 11, 20)).toThrow();
		expect(() => drawLevelRooms(createRng(1), 40, 17)).toThrow();
		/* the smallest that always ends: seeds across the range */
		for (let seed = 1; seed <= 200; seed++) {
			expect(() => drawLevelRooms(createRng(seed), 12, 18)).not.toThrow();
		}
	});
});
