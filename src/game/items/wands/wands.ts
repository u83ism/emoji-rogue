import {
	calculateEnemyLevelBonus,
	calculateMagicSaveChancePercent,
	MAGIC_MISSILE_DAMAGE_BONUS,
	MAGIC_MISSILE_DAMAGE_DICE,
} from "../../balance.ts";
import { deriveEnemyHitState } from "../../combat/combat.ts";
import { rollDamageDice, rollToHit } from "../../combat/damage.ts";
import { ENEMY_STATS } from "../../enemies/enemyStats.ts";
import { buildEventLog } from "../../events.ts";
import type { Direction, Enemy, GameState } from "../../state.ts";
import { toEnemyName } from "../../vision.ts";
import { calculatePlayerDamageBonus } from "../equipment/equipmentStats.ts";
import { traceFlightStop } from "../throw.ts";

/**
 * A wand of slow monster on the nearest visible enemy, as original Rogue's
 * do_zap(): a hasted one only loses its haste, any other is slowed for good
 * — acting every other move, starting with the next (enemies/turn/enemySpeed.ts).
 * Either way the zap wakes it and breaks a hold (runto()). The bolt flies
 * `direction` (original Rogue's do_zap()) to the first monster or wall
 * (throw.ts's traceFlightStop); meeting no monster, the charge is spent for
 * nothing. Without a direction it is a no-op — same reference, no turn
 * spent (every wand here does the same). Consumption from inventory happens in the dispatcher
 * (items/use.ts).
 */
export const deriveUseSlowWandState = (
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
	const wasHasted = target.speed === "hasted";
	return {
		...state,
		enemies: state.enemies.map((enemy) =>
			enemy === target
				? {
						...enemy,
						speed: wasHasted ? "normal" : "slowed-acting",
						awake: true,
						held: false,
					}
				: enemy,
		),
		events: buildEventLog(state.events, [
			{
				type: wasHasted ? "enemy-slowed-removed" : "enemy-slowed",
				payload: { target: target.kind },
			},
		]),
	};
};

/**
 * A wand of magic missile's bolt against `target`, as original Rogue's
 * do_zap(): the target first gets a save against magic for its level
 * (calculateMagicSaveChancePercent) — a pass makes the missile vanish
 * (magic-missile-vanished, the target left asleep or awake as it was).
 * Otherwise the bolt never misses (its +100 to hit) and deals
 * MAGIC_MISSILE_DAMAGE_DICE + MAGIC_MISSILE_DAMAGE_BONUS + the player's
 * damage bonus (strength and the wielded weapon's — roll_em() treats the
 * bolt as launched from whatever is wielded). The player does not move; only
 * the caller decides whether the target was even reachable (visible).
 */
export const deriveMagicMissileWandStrikeState = (
	state: GameState,
	target: Enemy,
): GameState => {
	const save = rollToHit(
		state.rng,
		calculateMagicSaveChancePercent(
			ENEMY_STATS[target.kind].level + calculateEnemyLevelBonus(state.floor),
		),
	);
	if (save.hit) {
		return {
			...state,
			rng: save.rng,
			events: buildEventLog(state.events, [
				{
					type: "magic-missile-vanished",
					payload: { target: toEnemyName(state, target) },
				},
			]),
		};
	}
	const diceRoll = rollDamageDice(
		save.rng,
		MAGIC_MISSILE_DAMAGE_DICE,
		MAGIC_MISSILE_DAMAGE_BONUS + calculatePlayerDamageBonus(state),
		0,
	);
	return deriveEnemyHitState(
		{ ...state, rng: diceRoll.rng },
		target,
		diceRoll.damage,
		{
			type: "wand-struck",
			payload: { target: toEnemyName(state, target), damage: diceRoll.damage },
		},
	);
};

/**
 * A magic missile wand fires `direction` at the first monster in the way
 * (deriveMagicMissileWandStrikeState) — aimed like the slow wand.
 */
export const deriveUseMagicMissileWandState = (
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
	return deriveMagicMissileWandStrikeState(state, target);
};

/**
 * A haste monster wand, as original Rogue's do_zap(): the monster its bolt
 * meets (aimed like the slow wand) loses a slow if it has one, else is
 * hasted — two moves to every one of the player's. Either way it wakes and
 * any hold breaks (runto()).
 */
export const deriveUseHasteMonsterWandState = (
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
	const wasSlowed =
		target.speed === "slowed-acting" || target.speed === "slowed-resting";
	return {
		...state,
		enemies: state.enemies.map((enemy) =>
			enemy === target
				? {
						...enemy,
						speed: wasSlowed ? "normal" : "hasted",
						awake: true,
						held: false,
					}
				: enemy,
		),
		events: buildEventLog(state.events, [
			{
				type: wasSlowed ? "enemy-unslowed" : "enemy-hasted",
				payload: { target: target.kind },
			},
		]),
	};
};

/** A wand of nothing (original Rogue's WS_NOP): zapped any way, it only spends a charge — and stays unknown. */
export const deriveUseNothingWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState => (direction === undefined ? state : { ...state });
