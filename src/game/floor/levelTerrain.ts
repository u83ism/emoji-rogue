import { addDoors, type Room } from "../../map/features.js";
import type { Rng } from "../../rng.js";
import { buildEmptyColumns } from "../columns.js";
import type { Position } from "../state.js";
import {
	drawLevelRooms,
	LEVEL_CELLS,
	type PlannedRoom,
	rollRogue,
} from "./levelRooms.js";

// Original Rogue 5.4's passages.c: do_passages() joins the nine cells
// (levelRooms.ts) with a spanning tree plus 0 to 4 extra passages; conn()
// digs each — a door on each facing wall (never a corner), a straight run,
// one jog in the blank lines between the two rooms, and a straight run in,
// so a passage never runs along a room's wall and digs it open.

/** rdes[].conn: each cell's neighbours, in ascending order. */
const NEIGHBOURS: readonly (readonly number[])[] = [
	[1, 3],
	[0, 2, 4],
	[1, 5],
	[0, 4, 6],
	[1, 3, 5, 7],
	[2, 4, 8],
	[3, 7],
	[4, 6, 8],
	[5, 7],
];

type Point = [number, number];

/** conn(): the tiles of one passage, its two doors (or gone-room tiles) included. */
const drawPassage = (
	rng: Rng,
	rooms: readonly PlannedRoom[],
	cellA: number,
	cellB: number,
): readonly Position[] => {
	const first = rooms[Math.min(cellA, cellB)];
	const second = rooms[Math.max(cellA, cellB)];
	if (first === undefined || second === undefined) {
		throw new Error("level passages: cell out of range");
	}
	/* 'd' (first above second) unless they are side by side ('r') */
	const vertical = Math.abs(cellA - cellB) !== 1;
	const start: Point = [first.x, first.y];
	const end: Point = [second.x, second.y];
	if (vertical) {
		if (!first.gone) {
			start[0] = first.x + rollRogue(rng, first.width - 2) + 1;
			start[1] = first.y + first.height - 1;
		}
		if (!second.gone) {
			end[0] = second.x + rollRogue(rng, second.width - 2) + 1;
		}
	} else {
		if (!first.gone) {
			start[0] = first.x + first.width - 1;
			start[1] = first.y + rollRogue(rng, first.height - 2) + 1;
		}
		if (!second.gone) {
			end[1] = second.y + rollRogue(rng, second.height - 2) + 1;
		}
	}
	const along = vertical ? 1 : 0;
	const across = vertical ? 0 : 1;
	let distance = Math.abs(start[along] - end[along]) - 1;
	let turnDistance = Math.abs(start[across] - end[across]);
	const turnStep = start[across] < end[across] ? 1 : -1;
	const turnSpot = rollRogue(rng, distance - 1) + 1;

	const tiles: Position[] = [
		{ x: start[0], y: start[1] },
		{ x: end[0], y: end[1] },
	];
	const current: Point = [start[0], start[1]];
	while (distance > 0) {
		current[along] += 1;
		if (distance === turnSpot) {
			for (; turnDistance > 0; turnDistance--) {
				tiles.push({ x: current[0], y: current[1] });
				current[across] += turnStep;
			}
		}
		tiles.push({ x: current[0], y: current[1] });
		distance--;
	}
	if (current[along] + 1 !== end[along] || current[across] !== end[across]) {
		throw new Error("level passages: a passage missed its far door");
	}
	return tiles;
};

/** do_passages(): every passage's tiles. */
const drawLevelPassages = (
	rng: Rng,
	rooms: readonly PlannedRoom[],
): readonly Position[] => {
	const tiles: Position[] = [];
	const joined = new Set<string>();
	const pairKey = (cellA: number, cellB: number): string =>
		`${Math.min(cellA, cellB)}-${Math.max(cellA, cellB)}`;
	/* the rnd(++j) == 0 pick: each eligible neighbour equally likely */
	const pickNeighbour = (
		cell: number,
		isEligible: (neighbour: number) => boolean,
	): number | undefined => {
		let picked: number | undefined;
		let count = 0;
		for (const neighbour of NEIGHBOURS[cell] ?? []) {
			if (isEligible(neighbour) && rollRogue(rng, ++count) === 0) {
				picked = neighbour;
			}
		}
		return picked;
	};
	const join = (cellA: number, cellB: number): void => {
		tiles.push(...drawPassage(rng, rooms, cellA, cellB));
		joined.add(pairKey(cellA, cellB));
	};

	let from = rollRogue(rng, LEVEL_CELLS);
	const inGraph = new Set([from]);
	while (inGraph.size < LEVEL_CELLS) {
		const next = pickNeighbour(from, (neighbour) => !inGraph.has(neighbour));
		if (next === undefined) {
			do {
				from = rollRogue(rng, LEVEL_CELLS);
			} while (!inGraph.has(from));
		} else {
			inGraph.add(next);
			join(from, next);
		}
	}
	for (let extra = rollRogue(rng, 5); extra > 0; extra--) {
		const cell = rollRogue(rng, LEVEL_CELLS);
		const next = pickNeighbour(
			cell,
			(neighbour) => !joined.has(pairKey(cell, neighbour)),
		);
		if (next !== undefined) {
			join(cell, next);
		}
	}
	return tiles;
};

export interface LevelTerrain {
	/** Column-major: 1 wall, 0 floor. */
	readonly terrain: number[][];
	/** The real (not gone) rooms by their floor, in cell order, with their doorways. */
	readonly rooms: readonly Room[];
}

/** A new level's rooms and passages, as original Rogue's do_rooms() and do_passages(). */
export const drawLevelTerrain = (
	rng: Rng,
	width: number,
	height: number,
): LevelTerrain => {
	const plannedRooms = drawLevelRooms(rng, width, height);
	const passageTiles = drawLevelPassages(rng, plannedRooms);
	const terrain = buildEmptyColumns(width).map(() =>
		new Array<number>(height).fill(1),
	);
	const dig = (x: number, y: number): void => {
		const column = terrain[x];
		if (column === undefined || y < 0 || y >= height) {
			throw new Error(`level terrain: ${x},${y} is off the map`);
		}
		column[y] = 0;
	};
	const realRooms = plannedRooms.filter((room) => !room.gone);
	for (const room of realRooms) {
		for (let x = room.x + 1; x < room.x + room.width - 1; x++) {
			for (let y = room.y + 1; y < room.y + room.height - 1; y++) {
				dig(x, y);
			}
		}
	}
	for (const tile of passageTiles) {
		dig(tile.x, tile.y);
	}
	const rooms = realRooms.map((planned): Room => {
		const room: Room = {
			kind: "room",
			x1: planned.x + 1,
			y1: planned.y + 1,
			x2: planned.x + planned.width - 2,
			y2: planned.y + planned.height - 2,
			doors: {},
		};
		addDoors(room, (x, y) => terrain[x]?.[y] !== 0);
		return room;
	});
	return { terrain, rooms };
};
