import type { Rng } from "../../../rng.js";
import { buildEmptyColumns } from "../../columns.js";
import { drawLevelPassages } from "./levelPassages.js";
import { drawLevelRooms } from "./levelRooms.js";
import { addDoors, type Room } from "./roomShape.js";

// A new level's terrain: original Rogue 5.4's do_rooms() (levelRooms.ts,
// levelMaze.ts) and do_passages() (levelPassages.ts) dug into solid rock.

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
	floor: number,
): LevelTerrain => {
	const plannedRooms = drawLevelRooms(rng, width, height, floor);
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
		if (room.maze) {
			for (const tile of room.mazeTiles) {
				dig(tile.x, tile.y);
			}
			continue;
		}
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
			dark: planned.dark,
			maze: planned.maze,
		};
		/* door() records nothing for a maze: its passages just run on into the corridors */
		if (!planned.maze) {
			addDoors(room, (x, y) => terrain[x]?.[y] !== 0);
		}
		return room;
	});
	return { terrain, rooms };
};
