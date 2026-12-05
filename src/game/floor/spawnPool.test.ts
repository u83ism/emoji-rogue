import { describe, expect, it } from "vitest";
import { encodePointKey } from "../../pointkey.ts";
import { toRng, toRngState } from "../../rng.ts";
import type { Position } from "../state.ts";
import { drawRoomFloorTile, drawSpawnTileWhere } from "./spawnPool.ts";
import type { Room } from "./terrain/roomShape.ts";

describe("drawRoomFloorTile", () => {
	/* a 3x2 interior room (10..12, 10..11), and a corridor tile outside it */
	const room: Room = {
		kind: "room",
		x1: 10,
		y1: 10,
		x2: 12,
		y2: 11,
		doors: { [encodePointKey(11, 9)]: 1 },
		dark: false,
		maze: false,
	};
	const buildFreeTiles = (): Position[] => [
		{ x: 11, y: 9 },
		{ x: 5, y: 5 },
		...[10, 11, 12].flatMap((x) => [10, 11].map((y) => ({ x, y }))),
	];

	it("only ever hands out tiles inside a room, taking each out of the pool", () => {
		const pool = buildFreeTiles();
		const rng = toRng(toRngState(4));
		const drawn: Position[] = [];
		for (let i = 0; i < 6; i++) {
			const tile = drawRoomFloorTile([room], pool, rng);
			if (tile !== undefined) drawn.push(tile);
		}
		expect(drawn).toHaveLength(6);
		for (const tile of drawn) {
			expect(tile.x >= 10 && tile.x <= 12 && tile.y >= 10 && tile.y <= 11).toBe(
				true,
			);
		}
		/* only the doorway and the corridor tile are left */
		expect(pool).toEqual([
			{ x: 11, y: 9 },
			{ x: 5, y: 5 },
		]);
	});

	it("is undefined once no room tile is free, or with no rooms at all", () => {
		const pool: Position[] = [{ x: 5, y: 5 }];
		expect(
			drawRoomFloorTile([room], pool, toRng(toRngState(1))),
		).toBeUndefined();
		expect(
			drawRoomFloorTile([], buildFreeTiles(), toRng(toRngState(1))),
		).toBeUndefined();
		expect(pool).toEqual([{ x: 5, y: 5 }]);
	});
});

describe("drawSpawnTileWhere", () => {
	it("draws only eligible tiles and removes the drawn tile from the pool", () => {
		const pool: Position[] = [
			{ x: 1, y: 0 },
			{ x: 2, y: 0 },
			{ x: 3, y: 0 },
		];
		const picked = drawSpawnTileWhere(
			pool,
			toRng(toRngState(1)),
			(position) => position.x === 2,
		);
		expect(picked).toEqual({ x: 2, y: 0 });
		expect(pool).toEqual([
			{ x: 1, y: 0 },
			{ x: 3, y: 0 },
		]);
	});

	it("returns undefined and leaves the pool untouched when nothing qualifies", () => {
		const pool: Position[] = [{ x: 1, y: 0 }];
		expect(drawSpawnTileWhere(pool, toRng(toRngState(1)), () => false)).toBe(
			undefined,
		);
		expect(pool.length).toBe(1);
	});
});
