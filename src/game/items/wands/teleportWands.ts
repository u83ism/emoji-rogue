import { DIRECTION_VECTORS } from "../../directions.ts";
import { removeDisguise } from "../../enemies/abilities/xerocDisguise.ts";
import { buildEventLog } from "../../events.ts";
import type { Direction, GameState } from "../../state.ts";
import { deriveEnemyTeleportState } from "../../teleport.ts";
import { traceFlightStop } from "../throw.ts";

/**
 * The wands that move a monster, hide it or strip its powers.
 *
 * A teleport wand forcibly relocates the first monster its bolt meets to a
 * random floor tile and wakes it — aimed like the slow wand.
 */
export const deriveUseTeleportWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState => {
	if (direction === undefined) {
		return state;
	}
	const { target } = traceFlightStop(state, direction);
	if (target === undefined) {
		/* the bolt met only a wall: the charge is spent all the same */
		return { ...state };
	}
	return deriveEnemyTeleportState(state, target);
};

/**
 * A teleport to wand, as original Rogue's do_zap() (WS_TELTO): the monster
 * its bolt meets is brought to the tile next to the player in the zapped
 * direction, awake and after them. Aimed like the slow wand.
 */
export const deriveUseTeleportToWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState => {
	if (direction === undefined) {
		return state;
	}
	const { target } = traceFlightStop(state, direction);
	if (target === undefined) {
		/* the bolt met only a wall: the charge is spent all the same */
		return { ...state };
	}
	const [deltaX, deltaY] = DIRECTION_VECTORS[direction];
	const destination = {
		x: state.player.x + deltaX,
		y: state.player.y + deltaY,
	};
	return {
		...state,
		enemies: state.enemies.map((enemy) =>
			enemy === target
				? { ...enemy, ...destination, awake: true, held: false }
				: enemy,
		),
		events: buildEventLog(state.events, [
			{ type: "enemy-pulled", payload: { target: target.kind } },
		]),
	};
};

/**
 * A wand of invisibility, as original Rogue's do_zap() (WS_INVIS): the
 * monster its bolt meets turns invisible — unseen from now on without see
 * invisible. It is not woken. Aimed like the slow wand.
 */
export const deriveUseInvisibilityWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState => {
	if (direction === undefined) {
		return state;
	}
	const { target } = traceFlightStop(state, direction);
	return {
		...state,
		enemies: state.enemies.map((enemy) =>
			enemy === target ? { ...enemy, invisible: true } : enemy,
		),
	};
};

/**
 * A wand of cancellation, as original Rogue's do_zap() (WS_CANCEL): the
 * monster its bolt meets loses every special power — no special attack, no
 * gaze, no flame, no disguise — and its invisibility. It is not woken.
 */
export const deriveUseCancellationWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState => {
	if (direction === undefined) {
		return state;
	}
	const { target } = traceFlightStop(state, direction);
	return {
		...state,
		enemies: state.enemies.map((enemy) =>
			enemy === target
				? { ...removeDisguise(enemy), cancelled: true, invisible: false }
				: enemy,
		),
	};
};
