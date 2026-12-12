import { canStepBetween, DIRECTION_VECTORS } from "../game/directions.ts";
import type { Direction, GameState, Position } from "../game/state.ts";
import { canSeeEnemy, findRoomAt } from "../game/vision.ts";
import { deriveNextSession, type Session } from "./session.ts";

// Running (走る): Shift and a direction key walks on until something worth
// a look, as original Rogue's do_run(). Input handling only: each step is
// an ordinary `move`, played and recorded one at a time, so the rules and
// the replay are those of walking. Named "dash" because "run" here already
// means one adventure (Session).
//
// Where it stops follows the original's Ctrl+direction run (door_stop),
// since Ctrl+h/j/m are taken by the terminal itself: a corner or a dead end
// (the step would hit a wall: do_move()'s hit_bound, no turn spent), a
// doorway, the stairs, an item or a trap stepped onto, being hit, the
// hunger stage changing, a secret found (search()), and — look() after each
// step — a door or a fork beside the way ahead, or anything lying or
// standing ahead. On top of those, as a held rest (restInterruption.ts),
// an enemy coming into view.

/** A guard against a step that never stops: more steps than the map has tiles. */
const MAX_DASH_STEPS = 80 * 24;

const isAt =
	(x: number, y: number) =>
	(position: Position): boolean =>
		position.x === x && position.y === y;

const isOpen = (state: GameState, x: number, y: number): boolean =>
	state.terrain[x]?.[y] === 0;

/** Original Rogue's DOOR: an open tile of a (non-maze) room's wall ring. */
const isDoorway = (state: GameState, x: number, y: number): boolean => {
	const room = findRoomAt(state.rooms, { x, y });
	return (
		isOpen(state, x, y) &&
		room !== undefined &&
		!room.maze &&
		(x === room.x1 - 1 ||
			x === room.x2 + 1 ||
			y === room.y1 - 1 ||
			y === room.y2 + 1)
	);
};

/** Original Rogue's F_PASS: open floor outside every room, or in a maze. */
const isPassage = (state: GameState, x: number, y: number): boolean => {
	const room = findRoomAt(state.rooms, { x, y });
	return (
		isOpen(state, x, y) &&
		!isDoorway(state, x, y) &&
		(room === undefined || room.maze)
	);
};

/** Whether something lies on (x, y) that look() draws as itself: an item, gold, the amulet, the stairs or a found trap. */
const hasThingAt = (state: GameState, x: number, y: number): boolean =>
	state.items.some(isAt(x, y)) ||
	state.goldPiles.some(isAt(x, y)) ||
	(state.amulet !== undefined && isAt(x, y)(state.amulet)) ||
	isAt(x, y)(state.stairs) ||
	state.traps.some((trap) => trap.seen && isAt(x, y)(trap));

/** Whether (x, y), next to the player, lies behind the line square to `direction` — look()'s `switch (runch)` skip; the tiles along that line are still looked at. */
const isBehind = (
	direction: Direction,
	player: Position,
	x: number,
	y: number,
): boolean => {
	const [dx, dy] = DIRECTION_VECTORS[direction];
	return (x - player.x) * dx + (y - player.y) * dy < 0;
};

/**
 * Whether look() stops a door_stop run after a step: anything shown ahead
 * or square beside, a doorway square beside or ahead, or more than one
 * passage leading on. Tiles of the other kind (room floor from a passage,
 * a passage from a room) are not looked at unless one is a doorway, nor a
 * passage tile diagonally past two walls.
 */
const isStoppedByLook = (state: GameState, direction: Direction): boolean => {
	const { player } = state;
	const playerIsDoor = isDoorway(state, player.x, player.y);
	const playerIsPassage = isPassage(state, player.x, player.y);
	let passages = 0;
	for (let y = player.y - 1; y <= player.y + 1; y++) {
		for (let x = player.x - 1; x <= player.x + 1; x++) {
			if (
				(x === player.x && y === player.y) ||
				isBehind(direction, player, x, y)
			) {
				continue;
			}
			const isDoor = isDoorway(state, x, y);
			const passage = isPassage(state, x, y);
			if (!playerIsDoor && !isDoor && playerIsPassage !== passage) {
				continue;
			}
			const isSquare = x === player.x || y === player.y;
			const isCutOff =
				!isSquare && !isOpen(state, player.x, y) && !isOpen(state, x, player.y);
			if (
				(passage || isDoor) &&
				(playerIsPassage || playerIsDoor) &&
				isCutOff
			) {
				continue;
			}
			if (
				hasThingAt(state, x, y) ||
				state.enemies.some(
					(enemy) => isAt(x, y)(enemy) && canSeeEnemy(state, enemy),
				)
			) {
				return true;
			}
			if (isDoor && isSquare) {
				return true;
			}
			if (passage && isSquare) {
				passages++;
			}
		}
	}
	return passages > 1;
};

const countSeenEnemies = (state: GameState): number =>
	state.enemies.filter((enemy) => canSeeEnemy(state, enemy)).length;

const countFoundSecrets = (state: GameState): number =>
	state.traps.filter((trap) => trap.seen).length - state.hiddenTiles.length;

/** Whether the step from `before` to `after`, meant to land on `target`, ends the dash. */
export const isDashStopped = (
	before: GameState,
	after: GameState,
	target: Position,
	direction: Direction,
): boolean => {
	const { x, y } = after.player;
	return (
		after.status !== "playing" ||
		after.floor !== before.floor ||
		!isAt(x, y)(target) ||
		after.playerHp < before.playerHp ||
		after.hungerStage !== before.hungerStage ||
		isDoorway(after, x, y) ||
		hasThingAt(before, x, y) ||
		(after.levitationTurnsRemaining === 0 && after.traps.some(isAt(x, y))) ||
		countFoundSecrets(after) > countFoundSecrets(before) ||
		countSeenEnemies(after) > countSeenEnemies(before) ||
		(after.blindTurnsRemaining === 0 && isStoppedByLook(after, direction))
	);
};

/** The session after dashing `direction`: steps played until isDashStopped, none at all when the first is into a wall. */
export const deriveDashSession = (
	session: Session,
	direction: Direction,
): Session => {
	const [dx, dy] = DIRECTION_VECTORS[direction];
	let current = session;
	for (let step = 0; step < MAX_DASH_STEPS; step++) {
		const before = current.state;
		const target = { x: before.player.x + dx, y: before.player.y + dy };
		if (
			before.status !== "playing" ||
			!isOpen(before, target.x, target.y) ||
			!canStepBetween(before.terrain, before.player, target)
		) {
			return current;
		}
		current = deriveNextSession(current, {
			type: "move",
			payload: { direction },
		});
		if (isDashStopped(before, current.state, target, direction)) {
			return current;
		}
	}
	return current;
};
