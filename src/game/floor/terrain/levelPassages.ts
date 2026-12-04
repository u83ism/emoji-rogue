import type { Rng } from "../../../rng.ts";
import type { Position } from "../../state.ts";
import { LEVEL_CELLS, type PlannedRoom, rollRogue } from "./levelRooms.ts";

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

/* Rogue retries without limit; past this, the edge cannot be hit by rolling (below) */
const MAZE_END_ATTEMPTS = 1000;

/**
 * Where a passage meets `room`: `roll` once for a plain room; for a maze,
 * rolled again until it lands on one of the maze's passages, as conn() does.
 * The original can roll forever when the edge's only passages lie outside
 * the rolled range (an edge on an odd offset, where passages are sparse):
 * after MAZE_END_ATTEMPTS this takes a random passage tile on the same edge
 * line instead.
 */
const rollPassageEnd = (
	rng: Rng,
	room: PlannedRoom,
	roll: () => Point,
): Point => {
	const isPassage = (point: Point): boolean =>
		room.mazeTiles.some((tile) => tile.x === point[0] && tile.y === point[1]);
	let point = roll();
	for (let attempt = 1; room.maze && !isPassage(point); attempt++) {
		if (attempt >= MAZE_END_ATTEMPTS) {
			const [lineX, lineY] = point;
			const onLine = room.mazeTiles.filter((tile) =>
				lineY === room.y || lineY === room.y + room.height - 1
					? tile.y === lineY
					: tile.x === lineX,
			);
			const picked = onLine[rollRogue(rng, onLine.length)];
			if (picked === undefined) {
				throw new Error("level passages: a maze edge without passages");
			}
			return [picked.x, picked.y];
		}
		point = roll();
	}
	return point;
};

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
			[start[0], start[1]] = rollPassageEnd(rng, first, () => [
				first.x + rollRogue(rng, first.width - 2) + 1,
				first.y + first.height - 1,
			]);
		}
		if (!second.gone) {
			[end[0], end[1]] = rollPassageEnd(rng, second, () => [
				second.x + rollRogue(rng, second.width - 2) + 1,
				second.y,
			]);
		}
	} else {
		if (!first.gone) {
			[start[0], start[1]] = rollPassageEnd(rng, first, () => [
				first.x + first.width - 1,
				first.y + rollRogue(rng, first.height - 2) + 1,
			]);
		}
		if (!second.gone) {
			[end[0], end[1]] = rollPassageEnd(rng, second, () => [
				second.x,
				second.y + rollRogue(rng, second.height - 2) + 1,
			]);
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
export const drawLevelPassages = (
	rng: Rng,
	rooms: readonly PlannedRoom[],
): readonly Position[] => {
	const tiles: Position[] = [];
	const joined = new Set<string>();
	const encodePairKey = (cellA: number, cellB: number): string =>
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
		joined.add(encodePairKey(cellA, cellB));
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
			(neighbour) => !joined.has(encodePairKey(cell, neighbour)),
		);
		if (next !== undefined) {
			join(cell, next);
		}
	}
	return tiles;
};
