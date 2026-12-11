import { rollIsWithinPercent, stepUniform } from "../../../rng.ts";
import { isWithinReach } from "../../directions.ts";
import type { Enemy, GameState } from "../../state.ts";
import { deriveDragonFlameResult } from "../abilities/dragonFlame.ts";
import { deriveAdjacentActionResult } from "./adjacentAction.ts";
import { ERRATIC_MOVE_CHANCE_PERCENT } from "./enemyFlight.ts";
import {
	deriveChaseMovementResult,
	deriveEnemyMovementResult,
	deriveWanderStep,
	isScareTile,
} from "./enemyMovement.ts";
import type {
	EnemyActionResult,
	EnemyActor,
	EnemyTurnProgress,
} from "./enemyTurnTypes.ts";

/**
 * One action of one awake, unfrozen enemy. A confused one (original
 * Rogue's chase() with ISHUH) stumbles one random step four times in five,
 * and each stumble has a one-in-twenty chance to clear its confusion. A kind listed in
 * ERRATIC_MOVE_CHANCE_PERCENT (bat, phantom) first rolls that chance to
 * flutter one random step instead — even away from a player it stands next
 * to, which is what makes a bat so hard to pin down.
 * Adjacent to the player it acts in place (adjacentAction.ts: an attack,
 * or a kind's own special — stealing, the flytrap's hold, the ice monster's
 * freeze). Otherwise it moves or does its kind's ranged thing
 * (enemyMovement.ts's deriveEnemyMovementResult). `enemy` is the enemy as it
 * started the turn; `actor` is where it stands and what HP it has now.
 * `occupied` is the other enemies' tiles.
 */
export const deriveEnemyActionResult = (
	state: GameState,
	enemy: Enemy,
	actor: EnemyActor,
	turnProgress: EnemyTurnProgress,
	occupied: ReadonlySet<string>,
): EnemyActionResult => {
	let progress = turnProgress;
	if (actor.confused) {
		const stagger = stepUniform(progress.rng);
		if (Math.floor(stagger.value * 5) !== 0) {
			const stumbled = deriveWanderStep(
				state,
				actor.position,
				occupied,
				stagger.state,
			);
			const recovery = stepUniform(stumbled.rng);
			return {
				actor: {
					...actor,
					position: stumbled.position,
					confused: Math.floor(recovery.value * 20) !== 0,
				},
				progress: { ...progress, rng: recovery.state },
			};
		}
		progress = { ...progress, rng: stagger.state };
	}
	const erraticChancePercent = ERRATIC_MOVE_CHANCE_PERCENT[enemy.kind];
	if (erraticChancePercent === undefined) {
		return deriveIntendedActionResult(state, enemy, actor, progress, occupied);
	}
	const erraticRoll = rollIsWithinPercent(progress.rng, erraticChancePercent);
	if (!erraticRoll.isWithin) {
		return deriveIntendedActionResult(
			state,
			enemy,
			actor,
			{ ...progress, rng: erraticRoll.state },
			occupied,
		);
	}
	const fluttered = deriveWanderStep(
		state,
		actor.position,
		occupied,
		erraticRoll.state,
	);
	return {
		actor: { ...actor, position: fluttered.position },
		progress: { ...progress, rng: fluttered.rng },
	};
};

/** What the enemy does when it is not lurching about at random — see deriveEnemyActionResult. */
const deriveIntendedActionResult = (
	state: GameState,
	enemy: Enemy,
	actor: EnemyActor,
	progress: EnemyTurnProgress,
	occupied: ReadonlySet<string>,
): EnemyActionResult => {
	const goal = enemy.goal;
	if (goal !== undefined) {
		/* original Rogue's do_chase() toward t_dest: no attack on the way */
		const atGoal = actor.position.x === goal.x && actor.position.y === goal.y;
		if (atGoal) {
			return { actor, progress };
		}
		const step = deriveChaseMovementResult(
			state,
			actor.position,
			occupied,
			progress.rng,
			goal,
		);
		return {
			actor: { ...actor, position: step.position },
			progress: { ...progress, rng: step.rng },
		};
	}
	if (enemy.kind === "dragon" && !enemy.cancelled) {
		const flame = deriveDragonFlameResult(state, actor.position, progress);
		if (flame.breathed) {
			return { actor, progress: flame.progress };
		}
		return deriveChaseOrBiteResult(
			state,
			enemy,
			actor,
			flame.progress,
			occupied,
		);
	}
	return deriveChaseOrBiteResult(state, enemy, actor, progress, occupied);
};

/** Chase the player while out of reach, else act next to them. */
const deriveChaseOrBiteResult = (
	state: GameState,
	enemy: Enemy,
	actor: EnemyActor,
	progress: EnemyTurnProgress,
	occupied: ReadonlySet<string>,
): EnemyActionResult => {
	/* standing on a scare monster scroll, the player cannot be attacked */
	const scared = isScareTile(state, state.player.x, state.player.y);
	if (scared || !isWithinReach(state.terrain, actor.position, state.player)) {
		const movement = deriveEnemyMovementResult(
			state,
			enemy,
			actor.position,
			occupied,
			progress.rng,
		);
		return {
			actor: { ...actor, position: movement.position },
			progress: { ...progress, rng: movement.rng },
		};
	}
	return deriveAdjacentActionResult(state, enemy, actor, progress);
};
