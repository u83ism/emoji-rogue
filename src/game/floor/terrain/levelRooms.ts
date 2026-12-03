import type { Rng } from "../../../rng.ts";
import type { Position } from "../../state.ts";
import { carveMaze } from "./levelMaze.ts";

// Original Rogue 5.4's rooms.c do_rooms(): the level is a 3x3 grid of
// cells, and each cell holds one room kept entirely inside it — or, for
// 0 to 3 of them, a "gone" room that is a single passage tile. Keeping every
// room inside its cell is what leaves a blank line between neighbouring
// rooms for passages.c's conn() to turn in (levelTerrain.ts), so a passage
// never runs along a room's wall. Each room is first rolled dark or not,
// and a dark one may instead be a maze filling its whole cell (levelMaze.ts).
//
// The map is Rogue's whole screen: its row r is Rogue's line r, so
// NUMLINES is the height. Rogue keeps the level off line 0 (the message
// line) and the last (the status line), and here those two rows stay
// rock — the walls drawn beside a passage on the first or last level line
// need them.

/** MAXROOMS: the 3x3 cells, numbered left to right, then top to bottom. */
export const LEVEL_CELLS = 9;

/** A cell's room as rooms.c's struct room: r_pos and r_max, and its flags. */
export interface PlannedRoom {
	readonly gone: boolean;
	/** ISDARK. A maze is never dark (the original sets its flags to ISMAZE alone). */
	readonly dark: boolean;
	/** ISMAZE: no walls, the whole box a maze of passages (`mazeTiles`). */
	readonly maze: boolean;
	/** The upper-left wall corner (a maze's box corner); for a gone room, its one tile. */
	readonly x: number;
	readonly y: number;
	/** Walls included; 0 for a gone room. */
	readonly width: number;
	readonly height: number;
	/** A maze's passage tiles; empty for any other room. */
	readonly mazeTiles: readonly Position[];
}

/** common.c's rnd(): 0 to range - 1, and 0 for an empty range. */
export const rollRogue = (rng: Rng, range: number): number =>
	range <= 0 ? 0 : rng.getUniformInt(0, range - 1);

interface CellSize {
	readonly x: number;
	readonly y: number;
}

/** bsze: NUMCOLS / 3 by NUMLINES / 3. */
const calculateCellSize = (width: number, height: number): CellSize => ({
	x: Math.floor(width / 3),
	y: Math.floor(height / 3),
});

/** new_level.c's rnd_room() for each of the rnd(4) gone rooms: distinct cells. */
const drawGoneCells = (rng: Rng): ReadonlySet<number> => {
	const gone = new Set<number>();
	const leftOut = rollRogue(rng, 4);
	while (gone.size < leftOut) {
		gone.add(rollRogue(rng, LEVEL_CELLS));
	}
	return gone;
};

/**
 * A maze room: its whole cell (bsze - 1), off the message line. The original
 * also moves a far-left maze from column 1 to 0; here it stays at 1, the same
 * columns a far-left room may take, so the rock column 0 is still there to be
 * drawn as the wall beside its passages (as the first and last rows are). The
 * box keeps its size, so the maze draws on the rng exactly as the original's.
 */
const drawMazeInCell = (
	rng: Rng,
	cell: CellSize,
	topX: number,
	topY: number,
): PlannedRoom => {
	const box = {
		x: topX,
		y: topY === 0 ? 1 : topY,
		width: cell.x - 1,
		height: topY === 0 ? cell.y - 2 : cell.y - 1,
	};
	return {
		gone: false,
		dark: false,
		maze: true,
		...box,
		mazeTiles: carveMaze((range) => rollRogue(rng, range), box),
	};
};

const drawRoomInCell = (
	rng: Rng,
	cell: CellSize,
	topX: number,
	topY: number,
	dark: boolean,
	above: PlannedRoom | undefined,
): PlannedRoom => {
	/* do { ... } while (r_pos.y == 0): never on Rogue's message line */
	for (;;) {
		const width = rollRogue(rng, cell.x - 4) + 4;
		let height = rollRogue(rng, cell.y - 4) + 4;
		const x = topX + rollRogue(rng, cell.x - width);
		let y = topY + rollRogue(rng, cell.y - height);
		/* "check to see if room is too close to above maze" */
		if (above?.maze === true && above.y + above.height === y - 1) {
			y += 1;
			if (height > 4) {
				height -= 1;
			}
		}
		if (y !== 0) {
			return {
				gone: false,
				dark,
				maze: false,
				x,
				y,
				width,
				height,
				mazeTiles: [],
			};
		}
	}
};

/**
 * The nine cells' rooms, in cell order, for the level `floor`: a room is
 * dark when rnd(10) < level - 1, and a dark one a maze one time in fifteen.
 * Throws for a map smaller than 12x18 (a programmer error: the game's map
 * is fixed at 80x24) — a cell must fit a 4x4 walled room, and a top-row cell
 * a 4-tall room with two offsets to roll, or drawRoomInCell's message-line
 * retry never ends.
 */
export const drawLevelRooms = (
	rng: Rng,
	width: number,
	height: number,
	floor: number,
): readonly PlannedRoom[] => {
	const cell = calculateCellSize(width, height);
	if (cell.x < 4 || cell.y < 6) {
		throw new Error(`level rooms: a ${width}x${height} map is too small`);
	}
	const gone = drawGoneCells(rng);
	const rooms: PlannedRoom[] = [];
	for (let index = 0; index < LEVEL_CELLS; index++) {
		const topX = (index % 3) * cell.x + 1;
		const topY = Math.floor(index / 3) * cell.y;
		if (gone.has(index)) {
			rooms.push({
				gone: true,
				dark: false,
				maze: false,
				x: topX + rollRogue(rng, cell.x - 2) + 1,
				y: topY + rollRogue(rng, cell.y - 2) + 1,
				width: 0,
				height: 0,
				mazeTiles: [],
			});
			continue;
		}
		const dark = rollRogue(rng, 10) < floor - 1;
		if (dark && rollRogue(rng, 15) === 0) {
			rooms.push(drawMazeInCell(rng, cell, topX, topY));
			continue;
		}
		/* the original's `i > 3` (not >= 3): the first cell of the middle row never checks */
		const above = index > 3 ? rooms[index - 3] : undefined;
		rooms.push(drawRoomInCell(rng, cell, topX, topY, dark, above));
	}
	return rooms;
};
