import { encodePointKey } from "../../pointkey.ts";
import type { Cell } from "../../renderer/index.ts";
import { findRoomDoors } from "../floor/passages.ts";
import type { GameState, GameStatus } from "../state.ts";
import {
	canSeeInvisible,
	computePlayerVisiblePoints,
	findRoomAt,
} from "../vision.ts";
import { resolveEnemyCell } from "./enemyCells.ts";
import {
	AMULET_CELL,
	DEAD_PLAYER_CELL,
	DOOR_CELL,
	FALLBACK_CELL,
	GOLD_CELL,
	ITEM_GLYPHS,
	MAGIC_CELL,
	PASSAGE_CELL,
	PLAYER_CELL,
	REMEMBERED_DOOR_CELL,
	REMEMBERED_FLOOR_CELL,
	REMEMBERED_PASSAGE_CELL,
	REMEMBERED_STAIRS_CELL,
	REMEMBERED_WALL_CELL,
	STAIRS_CELL,
	TERRAIN_GLYPHS,
	TRAP_CELL,
	UNEXPLORED_CELL,
	WON_PLAYER_CELL,
} from "./glyphs.ts";

const toCell = (
	state: GameState,
	visiblePoints: ReadonlySet<string>,
	doors: ReadonlySet<string>,
	x: number,
	y: number,
): Cell => {
	const value = state.terrain[x]?.[y];
	const isDoor = doors.has(encodePointKey(x, y));
	/* original Rogue's '#' apart from a room's '.': floor outside every
	 * room, its walls included — a gone room's junction too */
	const room = findRoomAt(state.rooms, { x, y });
	const isPassage = value === 0 && !isDoor && (room === undefined || room.maze);
	if (visiblePoints.has(encodePointKey(x, y))) {
		if (isDoor || isPassage) {
			return isDoor ? DOOR_CELL : PASSAGE_CELL;
		}
		return (
			(value !== undefined ? TERRAIN_GLYPHS[value] : undefined) ?? FALLBACK_CELL
		);
	}
	if (state.explored[x]?.[y]) {
		if (x === state.stairs.x && y === state.stairs.y) {
			return REMEMBERED_STAIRS_CELL;
		}
		if (isDoor) {
			return REMEMBERED_DOOR_CELL;
		}
		if (isPassage) {
			return REMEMBERED_PASSAGE_CELL;
		}
		return value === 1 ? REMEMBERED_WALL_CELL : REMEMBERED_FLOOR_CELL;
	}
	return UNEXPLORED_CELL;
};

/** Every doorway of the floor (original Rogue's '+'): the open tiles of each room's wall ring. A secret door, still wall, is none. */
const collectDoors = (state: GameState): ReadonlySet<string> =>
	new Set(
		state.rooms.flatMap((room) =>
			findRoomDoors(state, room).map((door) => encodePointKey(door.x, door.y)),
		),
	);

/** Which glyph stands on the player's own tile, by run outcome. */
const resolvePlayerCell = (status: GameStatus): Cell => {
	if (status === "dead") {
		return DEAD_PLAYER_CELL;
	}
	if (status === "won") {
		return WON_PLAYER_CELL;
	}
	return PLAYER_CELL;
};

/**
 * The complete frame for one state: three layers (visible terrain in emoji,
 * remembered terrain as silhouettes, unexplored darkness) with the player
 * drawn on top, ready for `<GameScreen>`. Pure — rendering effects stay in
 * the shell (`main.tsx`).
 */
export const buildFrameGrid = (state: GameState): Cell[][] => {
	const visiblePoints = computePlayerVisiblePoints(state);
	const doors = collectDoors(state);

	const grid: Cell[][] = [];
	for (let y = 0; y < state.height; y++) {
		const row: Cell[] = [];
		for (let x = 0; x < state.width; x++) {
			row.push(toCell(state, visiblePoints, doors, x, y));
		}
		grid.push(row);
	}

	/* overlay order = precedence, lowest first: gold < items < amulet < stairs < enemies < player */
	for (const pile of state.goldPiles) {
		if (!visiblePoints.has(encodePointKey(pile.x, pile.y))) {
			continue;
		}
		const goldRow = grid[pile.y];
		if (goldRow !== undefined) {
			goldRow[pile.x] = GOLD_CELL;
		}
	}

	for (const item of state.items) {
		if (!visiblePoints.has(encodePointKey(item.x, item.y))) {
			continue;
		}
		const itemRow = grid[item.y];
		if (itemRow !== undefined) {
			itemRow[item.x] = ITEM_GLYPHS[item.kind];
		}
	}

	if (
		state.amulet !== undefined &&
		visiblePoints.has(encodePointKey(state.amulet.x, state.amulet.y))
	) {
		const amuletRow = grid[state.amulet.y];
		if (amuletRow !== undefined) {
			amuletRow[state.amulet.x] = AMULET_CELL;
		}
	}

	/* a found trap stays drawn — in sight or remembered — under whatever stands on it */
	for (const trap of state.traps) {
		const known =
			visiblePoints.has(encodePointKey(trap.x, trap.y)) ||
			state.explored[trap.x]?.[trap.y] === true;
		const trapRow = grid[trap.y];
		if (trap.seen && known && trapRow !== undefined) {
			trapRow[trap.x] = TRAP_CELL;
		}
	}

	/* what a detection sensed this turn shows wherever it is */
	for (const sensed of state.sensedItems) {
		const sensedRow = grid[sensed.y];
		if (sensedRow !== undefined) {
			sensedRow[sensed.x] =
				sensed.kind === "food" ? ITEM_GLYPHS["food-ration"] : MAGIC_CELL;
		}
	}

	/* the staircase shows while visible; enemies and the player draw over it */
	if (visiblePoints.has(encodePointKey(state.stairs.x, state.stairs.y))) {
		const stairsRow = grid[state.stairs.y];
		if (stairsRow !== undefined) {
			stairsRow[state.stairs.x] = STAIRS_CELL;
		}
	}

	/* enemies are drawn while visible, or unconditionally while detected
	 * (the detect monster potion's timed effect) — except a phantom, which
	 * only shows to a player who can see invisible (original Rogue's
	 * see_monst()), even right next to it — detection shows it too. */
	const detectingMonsters = state.detectMonstersTurnsRemaining > 0;
	const hallucinating = state.hallucinatingTurnsRemaining > 0;
	const seesInvisible = canSeeInvisible(state);
	for (const enemy of state.enemies) {
		const inSight =
			visiblePoints.has(encodePointKey(enemy.x, enemy.y)) &&
			(!enemy.invisible || seesInvisible);
		if (!inSight && !detectingMonsters) {
			continue;
		}
		const enemyRow = grid[enemy.y];
		if (enemyRow !== undefined) {
			enemyRow[enemy.x] = resolveEnemyCell(enemy, {
				inSight,
				hallucinating,
				turnsOnCurrentFloor: state.turnsOnCurrentFloor,
				floor: state.floor,
			});
		}
	}

	const playerRow = grid[state.player.y];
	if (playerRow === undefined) {
		throw new Error("unreachable: player is always inside the terrain grid");
	}
	playerRow[state.player.x] = resolvePlayerCell(state.status);
	return grid;
};
