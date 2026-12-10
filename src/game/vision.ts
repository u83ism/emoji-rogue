import { encodePointKey } from "../pointkey.ts";
import { pickHallucinatedEnemyKind } from "./enemies/hallucination.ts";
import type { EnemyName } from "./events.ts";
import type { DungeonRoom, Enemy, GameState, Position } from "./state.ts";

/** The room whose floor or walls `position` lies in (doors included), if any — original Rogue's roomin(). */
export const findRoomAt = (
	rooms: readonly DungeonRoom[],
	position: Position,
): DungeonRoom | undefined =>
	rooms.find(
		(room) =>
			position.x >= room.x1 - 1 &&
			position.x <= room.x2 + 1 &&
			position.y >= room.y1 - 1 &&
			position.y <= room.y2 + 1,
	);

/** The room the player stands in, if any (findRoomAt). */
export const findPlayerRoom = (state: GameState): DungeonRoom | undefined =>
	findRoomAt(state.rooms, state.player);

/**
 * What the player sees right now, as original Rogue's cansee(): nothing at
 * all while blind; otherwise the eight tiles around them (LAMPDIST), and —
 * standing in a lit room — that whole room, walls and doors included. A
 * dark room, a maze or a corridor shows only the tiles around (a maze is
 * never entered through a door, so enter_room() never draws it whole). Derived on every
 * call — visibility is never stored, only the explored grid is.
 */
export const computePlayerVisiblePoints = (
	state: GameState,
): ReadonlySet<string> => {
	const visible = new Set<string>([
		encodePointKey(state.player.x, state.player.y),
	]);
	if (state.blindTurnsRemaining > 0) {
		return visible;
	}
	for (let x = state.player.x - 1; x <= state.player.x + 1; x++) {
		for (let y = state.player.y - 1; y <= state.player.y + 1; y++) {
			visible.add(encodePointKey(x, y));
		}
	}
	const room = findPlayerRoom(state);
	if (room !== undefined && !room.dark && !room.maze) {
		for (let x = room.x1 - 1; x <= room.x2 + 1; x++) {
			for (let y = room.y1 - 1; y <= room.y2 + 1; y++) {
				visible.add(encodePointKey(x, y));
			}
		}
	}
	return visible;
};

/**
 * The same state with its explored grid extended by everything currently
 * visible — and, as original Rogue's leave_room(), the remembered floor of
 * every dark room the player is not in forgotten again (its walls, doors
 * and the staircase stay remembered).
 */
export const deriveExploredState = (state: GameState): GameState => {
	const visiblePoints = computePlayerVisiblePoints(state);
	const here = findPlayerRoom(state);
	const isForgotten = (x: number, y: number): boolean =>
		!(x === state.stairs.x && y === state.stairs.y) &&
		state.rooms.some(
			(room) =>
				room.dark &&
				room !== here &&
				x >= room.x1 &&
				x <= room.x2 &&
				y >= room.y1 &&
				y <= room.y2,
		);
	return {
		...state,
		explored: state.explored.map((column, x) =>
			column.map((wasExplored, y) => {
				if (visiblePoints.has(encodePointKey(x, y))) {
					return true;
				}
				return wasExplored && !isForgotten(x, y);
			}),
		),
	};
};

/**
 * Every enemy currently in the player's field of view — the shared basis for
 * both the single-target wands/scrolls (see findNearestVisibleEnemy) and the
 * area-effect hold monster scroll (items/scrolls/scrolls.ts).
 */
export const findVisibleEnemies = (state: GameState): readonly Enemy[] => {
	const visiblePoints = computePlayerVisiblePoints(state);
	return state.enemies.filter(
		(enemy) =>
			visiblePoints.has(encodePointKey(enemy.x, enemy.y)) ||
			isInPlayerMaze(state, enemy),
	);
};

/**
 * Whether `position` is in the maze the player is in. Original Rogue's
 * cansee() sees anywhere in the player's room when it is not dark, and a
 * maze is not (its flags are ISMAZE alone): so the monsters all through the
 * player's maze are seen, though its passages show only around the player.
 */
const isInPlayerMaze = (state: GameState, position: Position): boolean => {
	const room = findPlayerRoom(state);
	return (
		room?.maze === true &&
		state.blindTurnsRemaining === 0 &&
		findRoomAt(state.rooms, position) === room
	);
};

/**
 * The closest (Manhattan distance) enemy currently in the player's field of
 * view, or undefined if none are visible — what the bot aims its missiles at
 * (bot/combatPolicy.ts). The player's own wands and missiles are aimed by
 * direction (throw.ts's traceFlightStop).
 */
export const findNearestVisibleEnemy = (
	state: GameState,
): Enemy | undefined => {
	const visibleEnemies = findVisibleEnemies(state);
	return visibleEnemies.reduce<Enemy | undefined>((closest, candidate) => {
		if (closest === undefined) {
			return candidate;
		}
		const candidateDistance =
			Math.abs(candidate.x - state.player.x) +
			Math.abs(candidate.y - state.player.y);
		const closestDistance =
			Math.abs(closest.x - state.player.x) +
			Math.abs(closest.y - state.player.y);
		return candidateDistance < closestDistance ? candidate : closest;
	}, undefined);
};

/**
 * Whether invisible monsters (the phantom — original Rogue's ISINVIS) show:
 * only with a see invisible potion running or the ring worn (CANSEE).
 * Detecting monsters shows them regardless (frame.ts).
 */
export const canSeeInvisible = (state: GameState): boolean =>
	state.seeInvisibleTurnsRemaining > 0 ||
	state.inventory.some(
		(item) => item.kind === "see-invisible-ring" && item.equipped,
	);

/**
 * How the log names `enemy`, as original Rogue's set_mname(): by its kind
 * when the player can see it (in sight, and a phantom only with see
 * invisible) or monsters are being detected — "something" otherwise, as
 * when blind. While hallucinating, by the false monster the map draws there
 * (set_mname() reads the screen; a disguised xeroc, drawn as a thing, gets a
 * random monster's name there too).
 */
export const toEnemyName = (state: GameState, enemy: Enemy): EnemyName => {
	if (state.detectMonstersTurnsRemaining === 0 && !canSeeEnemy(state, enemy)) {
		return "something";
	}
	return state.hallucinatingTurnsRemaining > 0
		? pickHallucinatedEnemyKind(enemy, state.turnsOnCurrentFloor)
		: enemy.kind;
};

/** Whether the player sees `enemy` — original Rogue's see_monst(): in sight, and a phantom only with see invisible. */
export const canSeeEnemy = (state: GameState, enemy: Enemy): boolean =>
	(computePlayerVisiblePoints(state).has(encodePointKey(enemy.x, enemy.y)) ||
		isInPlayerMaze(state, enemy)) &&
	(!enemy.invisible || canSeeInvisible(state));
