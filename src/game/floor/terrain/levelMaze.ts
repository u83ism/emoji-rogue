import { encodePointKey } from "../../../pointkey.ts";
import type { Position } from "../../state.ts";

/** The bounding box a maze room fills: rooms.c's r_pos and r_max. */
export interface MazeBox {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

/* dig()'s del[]: the four steps to the next maze point, in the original's order */
const STEPS: readonly (readonly [number, number])[] = [
	[2, 0],
	[-2, 0],
	[0, 2],
	[0, -2],
];

/**
 * Original Rogue's rooms.c do_maze() and dig(): a maze room's passage tiles.
 * The maze points sit at even offsets from the box's corner, up to its
 * r_max (inclusive — on the top row that reaches the blank line below the
 * box, as in the original). From a random point it digs, depth first, to a
 * random undug point two steps away, opening the tile between, and backs up
 * when none is left — so every point is reached and the maze is one tree.
 * `roll` is common.c's rnd(). (accnt_maze(), which only kept a list of exits
 * nothing reads, is left out.)
 */
export const carveMaze = (
	roll: (range: number) => number,
	box: MazeBox,
): readonly Position[] => {
	const tiles: Position[] = [];
	const dug = new Set<string>();
	/* putpass(): a passage tile (a secret one is rolled later, hiddenTiles.ts) */
	const putPassage = (offsetY: number, offsetX: number): void => {
		const key = encodePointKey(offsetX, offsetY);
		if (!dug.has(key)) {
			dug.add(key);
			tiles.push({ x: box.x + offsetX, y: box.y + offsetY });
		}
	};
	const dig = (y: number, x: number): void => {
		for (;;) {
			let count = 0;
			let nextY = 0;
			let nextX = 0;
			for (const [stepY, stepX] of STEPS) {
				const candidateY = y + stepY;
				const candidateX = x + stepX;
				if (
					candidateY < 0 ||
					candidateY > box.height ||
					candidateX < 0 ||
					candidateX > box.width ||
					dug.has(encodePointKey(candidateX, candidateY))
				) {
					continue;
				}
				count += 1;
				if (roll(count) === 0) {
					nextY = candidateY;
					nextX = candidateX;
				}
			}
			if (count === 0) {
				return;
			}
			putPassage((y + nextY) / 2, (x + nextX) / 2);
			putPassage(nextY, nextX);
			dig(nextY, nextX);
		}
	};
	const startY = Math.floor(roll(box.height) / 2) * 2;
	const startX = Math.floor(roll(box.width) / 2) * 2;
	putPassage(startY, startX);
	dig(startY, startX);
	return tiles;
};
