import type { RngState } from "../../rng.ts";
import { createRng } from "../../rng.ts";
import {
	calculateEnemyLevelBonus,
	calculatePlayerMagicSaveChancePercent,
	THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME,
} from "../balance.ts";
import { deriveXerocUnmaskingResult } from "../enemies/abilities/xerocDisguise.ts";
import { deriveCarriedItemsDropState } from "../enemies/enemyPack.ts";
import { calculateEnemyExperienceReward } from "../enemies/enemyStats.ts";
import { buildEventLog, type GameEvent } from "../events.ts";
import { drawGoldAmount } from "../floor/rooms.ts";
import {
	calculatePlayerDamageBonus,
	calculatePlayerDamageDice,
	calculateRingMeleeDamageBonus,
	sumRingBonus,
} from "../items/equipment/equipmentStats.ts";
import type { Enemy, GameState, Position } from "../state.ts";
import { toEnemyName } from "../vision.ts";
import { type DamageRoll, rollDamageDice, rollToHit } from "./damage.ts";
import { deriveExperienceGainState } from "./experience.ts";
import { calculatePlayerHitChancePercent } from "./hitChance.ts";

/**
 * The gold an orc or thief leaves behind, dropped straight into
 * goldCollected the instant it dies — no GoldPile entity involved, unlike
 * gold found on the floor. An orc drops one gold pile's worth; a thief
 * (original Rogue's leprechaun) drops one too, or
 * THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME of them when the player passes a magic
 * save — but only on the deepest floor reached so far, never while
 * climbing back up (the original's guard against farming them on the way
 * out). Consumes state.rng via the same "temporarily wake a stateful Rng"
 * pattern as teleport.ts's deriveRandomTeleportState.
 */
const deriveThiefGoldDropState = (state: GameState): GameState => {
	if (state.floor < state.deepestFloor) {
		return state;
	}
	const rng = createRng(1).setState(state.rng);
	const savedAgainstMagic =
		rng.getUniformInt(0, 99) <
		calculatePlayerMagicSaveChancePercent(
			state.playerLevel,
			sumRingBonus(state.inventory, "protection-ring"),
		);
	const pileCount = savedAgainstMagic ? THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME : 1;
	let amount = 0;
	for (let i = 0; i < pileCount; i++) {
		amount += drawGoldAmount(rng, state.floor);
	}
	return {
		...state,
		goldCollected: state.goldCollected + amount,
		rng: rng.getState(),
		events: buildEventLog(state.events, [
			{ type: "enemy-gold-drop", payload: { by: "thief", amount } },
		]),
	};
};

/** Whether the two touch, diagonals included (geometry only — directions.ts's isWithinReach also rules out cutting a corner). */
export const isAdjacent = (left: Position, right: Position): boolean =>
	Math.max(Math.abs(left.x - right.x), Math.abs(left.y - right.y)) === 1;

/**
 * The shared back half of every player-sourced hit: `damage` applied to
 * `target`, `hitEvent` logged, a kill removing the enemy (with enemy-defeated
 * and experience) or a survivor waking up, and the quiet turns natural
 * healing waits on reset either way. With the player's hands glowing
 * (nextHitConfuses, original Rogue's CANHUH) the glow passes into the
 * target, confusing it if it lives — said only while the player can see. Only how the damage and the event are produced differs between
 * melee, wand (the callers below) and a thrown weapon (items/throw.ts).
 */
export const deriveEnemyHitState = (
	state: GameState,
	target: Enemy,
	damage: number,
	hitEvent: GameEvent,
): GameState => {
	const remainingHp = target.hp - damage;
	const confuses = state.nextHitConfuses;
	const events: GameEvent[] = [hitEvent];
	if (confuses) {
		events.push({ type: "hands-stopped-glowing", payload: {} });
	}
	if (remainingHp <= 0) {
		events.push({
			type: "enemy-defeated",
			payload: { target: toEnemyName(state, target) },
		});
	} else if (confuses && state.blindTurnsRemaining === 0) {
		events.push({
			type: "enemy-confused",
			payload: { target: toEnemyName(state, target) },
		});
	}

	const enemies =
		remainingHp <= 0
			? state.enemies.filter((enemy) => enemy !== target)
			: state.enemies.map((enemy) =>
					enemy === target
						? {
								...enemy,
								hp: remainingHp,
								awake: true,
								held: false,
								confused: enemy.confused || confuses,
							}
						: enemy,
				);
	const next: GameState = {
		...state,
		nextHitConfuses: false,
		enemies,
		quietTurns: 0,
		events: buildEventLog(state.events, events),
	};
	if (remainingHp > 0) {
		return next;
	}
	const withExperience = deriveExperienceGainState(
		next,
		calculateEnemyExperienceReward(
			target.kind,
			target.maxHp,
			calculateEnemyLevelBonus(state.floor),
		),
	);
	const dropped = deriveCarriedItemsDropState(withExperience, target);
	return target.kind === "thief" ? deriveThiefGoldDropState(dropped) : dropped;
};

/**
 * Rolls the player's damage as original Rogue does: the weapon's dice (bare
 * hands otherwise) plus calculatePlayerDamageBonus (the strength bonus and
 * the equipped weapon's own damageBonus) and worn increase damage rings
 * (with a weapon only), never below 0.
 */
const rollPlayerDamage = (rng: RngState, state: GameState): DamageRoll =>
	rollDamageDice(
		rng,
		calculatePlayerDamageDice(state.inventory),
		calculatePlayerDamageBonus(state) +
			calculateRingMeleeDamageBonus(state.inventory),
		0,
	);

/**
 * The player's bump attack resolved against one enemy: it first rolls
 * calculatePlayerHitChancePercent — no edge against a sleeping target, since
 * original Rogue's fight() wakes it before rolling — and a
 * miss ends the turn with no damage (player-attack-missed) but still resets
 * quietTurns (swinging, even missing, is fighting). The
 * player does not move — attacking is what the movement turn was spent on.
 * Bumping a disguised xeroc only unmasks it: fight() returns before rolling.
 */
export const derivePlayerAttackState = (
	state: GameState,
	target: Enemy,
): GameState => {
	const unmasked = deriveXerocUnmaskingResult(state, target);
	if (unmasked.state !== state) {
		return unmasked.state;
	}
	const hitRoll = rollToHit(
		state.rng,
		calculatePlayerHitChancePercent(state, target.kind),
	);
	if (!hitRoll.hit) {
		return {
			...state,
			/* original Rogue's fight() wakes the target (runto()) before it even rolls */
			enemies: state.enemies.map((enemy) =>
				enemy === target ? { ...enemy, awake: true, held: false } : enemy,
			),
			rng: hitRoll.rng,
			quietTurns: 0,
			events: buildEventLog(state.events, [
				{
					type: "player-attack-missed",
					payload: { target: toEnemyName(state, target) },
				},
			]),
		};
	}
	const diceRoll = rollPlayerDamage(hitRoll.rng, state);
	return deriveEnemyHitState(
		{ ...state, rng: diceRoll.rng },
		target,
		diceRoll.damage,
		{
			type: "enemy-hit",
			payload: { target: toEnemyName(state, target), damage: diceRoll.damage },
		},
	);
};
