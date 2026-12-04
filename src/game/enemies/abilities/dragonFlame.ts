import { type RngState, stepUniform } from "../../../rng.ts";
import { buildPassageMap, findArea, isSameArea } from "../../floor/passages.ts";
import type { GameState, Position } from "../../state.ts";
import type { EnemyTurnProgress } from "../turn/enemyTurnTypes.ts";
import { BOLT_LENGTH, deriveFlameFlightProgress } from "./dragonFlameFlight.ts";

/** Original Rogue's DRAGONSHOT: a dragon in reach breathes one time in this many. */
const DRAGON_SHOT_DENOMINATOR = 5;

/** rnd(sides) == 0 off the rng. */
const rollIsZero = (
	rng: RngState,
	sides: number,
): { readonly zero: boolean; readonly rng: RngState } => {
	const roll = stepUniform(rng);
	return { zero: Math.floor(roll.value * sides) === 0, rng: roll.state };
};

/** Whether a dragon breathed fire this turn, and the turn's progress after it (deriveDragonFlameResult). */
export interface DragonFlameResult {
	readonly breathed: boolean;
	readonly progress: EnemyTurnProgress;
}

/**
 * A dragon's turn spent breathing fire, as original Rogue's do_chase(): in
 * the player's own room or corridor, on a straight line to them (row,
 * column or diagonal) within BOLT_LENGTH, one time in DRAGON_SHOT_DENOMINATOR
 * it breathes instead of moving or biting (deriveFlameFlightProgress). \`breathed\` false
 * leaves the turn to its usual action, with whatever rng the roll used.
 */
export const deriveDragonFlameResult = (
	state: GameState,
	dragon: Position,
	progress: EnemyTurnProgress,
): DragonFlameResult => {
	const deltaX = state.player.x - dragon.x;
	const deltaY = state.player.y - dragon.y;
	const inLine =
		deltaX === 0 || deltaY === 0 || Math.abs(deltaX) === Math.abs(deltaY);
	const passages = buildPassageMap(state);
	if (
		!inLine ||
		deltaX * deltaX + deltaY * deltaY > BOLT_LENGTH * BOLT_LENGTH ||
		!isSameArea(
			findArea(state, passages, dragon),
			findArea(state, passages, state.player),
		)
	) {
		return { breathed: false, progress };
	}
	const shot = rollIsZero(progress.rng, DRAGON_SHOT_DENOMINATOR);
	if (!shot.zero) {
		return { breathed: false, progress: { ...progress, rng: shot.rng } };
	}
	return {
		breathed: true,
		progress: deriveFlameFlightProgress(
			state,
			dragon,
			[Math.sign(deltaX), Math.sign(deltaY)],
			{
				...progress,
				rng: shot.rng,
				playerAttacked: true,
			},
		),
	};
};
