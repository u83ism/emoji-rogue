import type { Rng } from "../../rng.js";

// Original Rogue 5.4's rooms.c do_rooms(): the level is a 3x3 grid of
// cells, and each cell holds one room kept entirely inside it — or, for
// 0 to 3 of them, a "gone" room that is a single passage tile. Keeping every
// room inside its cell is what leaves a blank line between neighbouring
// rooms for passages.c's conn() to turn in (levelTerrain.ts), so a passage
// never runs along a room's wall.
//
// The map is Rogue's whole screen: its row r is Rogue's line r, so
// NUMLINES is the height. Rogue keeps the level off line 0 (the message
// line) and the last (the status line), and here those two rows stay
// rock — the walls drawn beside a passage on the first or last level line
// need them. Maze rooms (ISMAZE) are not made; dark rooms are rolled by
// layout.ts.

/** MAXROOMS: the 3x3 cells, numbered left to right, then top to bottom. */
export const LEVEL_CELLS = 9;

/** A cell's room as rooms.c's struct room: r_pos and r_max. */
export interface PlannedRoom {
	readonly gone: boolean;
	/** The upper-left wall corner; for a gone room, its one tile. */
	readonly x: number;
	readonly y: number;
	/** Walls included; 0 for a gone room. */
	readonly width: number;
	readonly height: number;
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

const drawRoomInCell = (
	rng: Rng,
	cell: CellSize,
	topX: number,
	topY: number,
): PlannedRoom => {
	/* do { ... } while (r_pos.y == 0): never on Rogue's message line */
	for (;;) {
		const width = rollRogue(rng, cell.x - 4) + 4;
		const height = rollRogue(rng, cell.y - 4) + 4;
		const x = topX + rollRogue(rng, cell.x - width);
		const y = topY + rollRogue(rng, cell.y - height);
		if (y !== 0) {
			return { gone: false, x, y, width, height };
		}
	}
};

/**
 * The nine cells' rooms, in cell order. Throws for a map smaller than
 * 12x18 (a programmer error: the game's map is fixed at 80x24) — a cell
 * must fit a 4x4 walled room, and a top-row cell a 4-tall room with two
 * offsets to roll, or drawRoomInCell's message-line retry never ends.
 */
export const drawLevelRooms = (
	rng: Rng,
	width: number,
	height: number,
): readonly PlannedRoom[] => {
	const cell = calculateCellSize(width, height);
	if (cell.x < 4 || cell.y < 6) {
		throw new Error(`level rooms: a ${width}x${height} map is too small`);
	}
	const gone = drawGoneCells(rng);
	return Array.from({ length: LEVEL_CELLS }, (_, index): PlannedRoom => {
		const topX = (index % 3) * cell.x + 1;
		const topY = Math.floor(index / 3) * cell.y;
		if (!gone.has(index)) {
			return drawRoomInCell(rng, cell, topX, topY);
		}
		return {
			gone: true,
			x: topX + rollRogue(rng, cell.x - 2) + 1,
			y: topY + rollRogue(rng, cell.y - 2) + 1,
			width: 0,
			height: 0,
		};
	});
};
