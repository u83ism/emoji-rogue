import {
	calculateEnemyLevelBonus,
	HIT_CHANCE_PERCENT_PER_POINT,
} from "../../game/balance.ts";
import type { DamageDice } from "../../game/combat/damage.ts";
import { calculateEnemyHitChancePercent } from "../../game/combat/hitChance.ts";
import {
	calculateStrengthDamageBonus,
	calculateStrengthHitBonus,
} from "../../game/combat/strength.ts";
import { isWithinReach } from "../../game/directions.ts";
import { ENEMY_STATS } from "../../game/enemies/enemyStats.ts";
import {
	calculatePlayerDamageDice,
	findEquippedWeapon,
} from "../../game/items/equipment/equipmentStats.ts";
import type { EnemySpeed, GameState } from "../../game/state.ts";
import type { BotKnowledge, SeenEnemy } from "../perception/knowledge.ts";

/** How many times an enemy acts per player turn, by its speed (original Rogue's ISHASTE/ISSLOW). */
const ACTIONS_PER_TURN: Readonly<Record<EnemySpeed, number>> = {
	normal: 1,
	hasted: 2,
	"slowed-acting": 0.5,
	"slowed-resting": 0.5,
};

/**
 * The share of max HP one landed freeze is counted as. An ice monster deals
 * no damage, but every hit freezes the player 2-3 more turns during which it
 * keeps striking, and past 50 frozen turns the player dies
 * (iceMonsterFreeze.ts) — a chain no amount of HP outlasts.
 */
const FREEZE_HP_SHARE = 1 / 4;

/** Whether `enemy` is an ice monster still able to freeze (not cancelled). */
const isFreezing = (enemy: SeenEnemy): boolean =>
	enemy.kind === "ice-monster" && !enemy.cancelled;

const calculateAverageRoll = (dice: DamageDice): number =>
	(dice.count * (dice.sides + 1)) / 2;

/**
 * The HP `enemy` is expected to take off the player each turn it stands
 * within reach: every attack's hit chance times its average roll, times how
 * often it acts. A held monster (hold monster scroll) does nothing. The
 * venus-flytrap's 0x0 row hides its real attack, the hold that bites for
 * flytrapHoldDamage and grows by one with every landed bite — counted here
 * as the current bite plus one more per turn at its hit chance. The ice
 * monster's freeze counts as FREEZE_HP_SHARE of max HP per hit.
 */
export const calculateEnemyDamagePerTurn = (
	state: GameState,
	enemy: SeenEnemy,
): number => {
	if (enemy.held) {
		return 0;
	}
	const hitShare = (kind: SeenEnemy["kind"]): number =>
		calculateEnemyHitChancePercent(
			kind,
			state.inventory,
			calculateEnemyLevelBonus(state.floor),
			state.playerRunFlag,
		) / 100;
	if (isFreezing(enemy)) {
		return (
			hitShare(enemy.kind) *
			state.playerMaxHp *
			FREEZE_HP_SHARE *
			ACTIONS_PER_TURN[enemy.speed]
		);
	}
	const perAction =
		enemy.kind === "venus-flytrap" && !enemy.cancelled
			? state.flytrapHoldDamage + hitShare(enemy.kind)
			: ENEMY_STATS[enemy.kind].attacks.reduce(
					(total, dice) =>
						total + hitShare(enemy.kind) * calculateAverageRoll(dice),
					0,
				);
	return perAction * ACTIONS_PER_TURN[enemy.speed];
};

/**
 * The turns the player is expected to need to kill `enemy` in melee
 * (Infinity when no swing can land): combat/hitChance.ts's swing and the
 * wielded weapon's dice and bonuses (the inventory shows a wielded
 * weapon's).
 */
export const calculateTurnsToDefeat = (
	state: GameState,
	enemy: SeenEnemy,
): number => {
	const known = findEquippedWeapon(state.inventory);
	const hitPoints =
		state.playerLevel +
		ENEMY_STATS[enemy.kind].armorClass -
		calculateEnemyLevelBonus(state.floor) +
		(known?.hitBonus ?? 0) +
		calculateStrengthHitBonus(state.playerStrength);
	const hitShare =
		Math.min(100, Math.max(0, hitPoints * HIT_CHANCE_PERCENT_PER_POINT)) / 100;
	const damage = Math.max(
		0,
		calculateAverageRoll(calculatePlayerDamageDice(state.inventory)) +
			calculateStrengthDamageBonus(state.playerStrength) +
			(known?.damageBonus ?? 0),
	);
	const perTurn = hitShare * damage;
	return perTurn > 0 ? enemy.estimatedHp / perTurn : Number.POSITIVE_INFINITY;
};

/** The monsters within reach of the player known to be awake — the ones fighting it right now. */
export const findAwakeEnemiesWithinReach = (
	state: GameState,
	knowledge: BotKnowledge,
): readonly SeenEnemy[] =>
	knowledge.enemies.filter(
		(enemy) => enemy.awake && isWithinReach(state.terrain, state.player, enemy),
	);

/**
 * The HP the player is expected to lose fighting `opponents` to the death, quickest kill first: each one keeps attacking until the turn it
 * falls, so its damage per turn counts for every turn spent on it and on the
 * ones killed before it.
 */
export const calculateExpectedFightDamage = (
	state: GameState,
	opponents: readonly SeenEnemy[],
): number => {
	const odds = opponents
		.map((enemy) => ({
			turns: calculateTurnsToDefeat(state, enemy),
			damagePerTurn: calculateEnemyDamagePerTurn(state, enemy),
		}))
		.sort((first, second) => first.turns - second.turns);
	let elapsedTurns = 0;
	let damage = 0;
	for (const opponent of odds) {
		elapsedTurns += opponent.turns;
		damage +=
			opponent.damagePerTurn === 0 ? 0 : opponent.damagePerTurn * elapsedTurns;
	}
	return damage;
};

/**
 * The most HP `enemy` can take off the player in one turn: every attack
 * landing for its top roll, as often as it acts (a slowed one still acts on
 * some turns). The flytrap's next bite is its hold damage plus one; an ice
 * monster's freeze can start the chain that kills, so it counts as all the
 * HP the player has.
 */
export const calculateEnemyMaxDamagePerTurn = (
	state: GameState,
	enemy: SeenEnemy,
): number => {
	if (enemy.held) {
		return 0;
	}
	if (isFreezing(enemy)) {
		return state.playerHp;
	}
	const perAction =
		enemy.kind === "venus-flytrap" && !enemy.cancelled
			? state.flytrapHoldDamage + 1
			: ENEMY_STATS[enemy.kind].attacks.reduce(
					(total, dice) => total + dice.count * dice.sides,
					0,
				);
	return perAction * Math.ceil(ACTIONS_PER_TURN[enemy.speed]);
};

/** The bot backs off once a fight is expected to cost more than this share of its current HP (numerator / denominator) — all of it: a half (or a third) had it run from fights it would have won, and fare worse over 400 seeds. */
const RISK_HP_NUMERATOR = 1;
const RISK_HP_DENOMINATOR = 1;

/**
 * Whether fighting `opponents` to the death is too risky: it is expected to
 * cost more HP than the bot is willing to risk (RISK_HP_NUMERATOR /
 * RISK_HP_DENOMINATOR of what it has), or their next turn could kill it
 * outright with top rolls — the swings of an early fight are wide.
 */
export const isFightTooRisky = (
	state: GameState,
	opponents: readonly SeenEnemy[],
): boolean =>
	calculateExpectedFightDamage(state, opponents) * RISK_HP_DENOMINATOR >
		state.playerHp * RISK_HP_NUMERATOR ||
	opponents.reduce(
		(total, enemy) => total + calculateEnemyMaxDamagePerTurn(state, enemy),
		0,
	) >= state.playerHp;
