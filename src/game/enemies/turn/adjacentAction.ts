import { calculateEnemyLevelBonus } from "../../balance.ts";
import { calculateEnemyHitChancePercent } from "../../combat/hitChance.ts";
import { type EnemyKind, withEvents } from "../../events.ts";
import type { Enemy, GameState } from "../../state.ts";
import { toEnemyName } from "../../vision.ts";
import { deriveFleeingTheftResult } from "../abilities/enemyFlee.ts";
import { deriveFlytrapAttackResult } from "../abilities/flytrapHold.ts";
import { deriveIceMonsterAttackResult } from "../abilities/iceMonsterFreeze.ts";
import { deriveEnemyAttackResult } from "../enemyAttack.ts";
import type {
	EnemyActionResult,
	EnemyActor,
	EnemyTurnProgress,
} from "./enemyTurnTypes.ts";

type AdjacentAction = (
	state: GameState,
	enemy: Enemy,
	actor: EnemyActor,
	progress: EnemyTurnProgress,
) => EnemyActionResult;

/**
 * Thief/nymph: an ordinary attack first (deriveDiceAttackResult — a thief's 1d1, a
 * nymph's 0d0); only a landed hit lets it steal (enemyFlee.ts), as in
 * original Rogue's attack(). A thief then always vanishes; a nymph only
 * once it has taken something.
 */
const stealAndFlee: AdjacentAction = (state, enemy, actor, progress) => {
	if (enemy.kind !== "thief" && enemy.kind !== "nymph") {
		throw new Error("unreachable: stealAndFlee is only listed for thieves");
	}
	const attacked = deriveDiceAttackResult(state, enemy, actor, progress);
	if (!attacked.landed || attacked.progress.died) {
		return attacked;
	}
	const { event, ...stolen } = deriveFleeingTheftResult(
		enemy.kind,
		attacked.progress.rng,
		attacked.progress.goldCollected,
		attacked.progress.inventory,
		state.playerLevel,
		state.floor,
	);
	if (event === undefined) {
		return attacked;
	}
	return {
		actor: { ...attacked.actor, fled: true },
		progress: withEvents({ ...attacked.progress, ...stolen }, [event]),
	};
};

/**
 * The kinds whose turn next to the player is not a plain melee attack. A
 * kind absent here attacks with its dice (deriveDiceAttackResult). A lookup table
 * rather than an if-chain (functional-style.md's limit) — converted at the
 * 4th special kind, the ice monster.
 */
const SPECIAL_ADJACENT_ACTIONS: Readonly<
	Partial<Record<EnemyKind, AdjacentAction>>
> = {
	thief: stealAndFlee,
	nymph: stealAndFlee,
	/* tightens its hold instead of rolling dice — flytrapHold.ts */
	"venus-flytrap": (state, enemy, actor, progress) => {
		const { events, ...squeezed } = deriveFlytrapAttackResult(
			progress.flytrapHoldDamage,
			progress.playerHp,
			calculateEnemyHitChancePercent(
				enemy.kind,
				progress.inventory,
				calculateEnemyLevelBonus(state.floor),
				progress.playerRunFlag,
			),
			progress.rng,
		);
		return {
			actor,
			progress: withEvents(
				{ ...progress, ...squeezed, died: progress.died || squeezed.died },
				events,
			),
		};
	},
	/* freezes instead of dealing damage — iceMonsterFreeze.ts */
	"ice-monster": (state, enemy, actor, progress) => {
		const { events, ...frozen } = deriveIceMonsterAttackResult(
			progress.playerParalyzedTurnsRemaining,
			calculateEnemyHitChancePercent(
				enemy.kind,
				progress.inventory,
				calculateEnemyLevelBonus(state.floor),
				progress.playerRunFlag,
			),
			progress.rng,
		);
		return {
			actor,
			progress: withEvents(
				{
					...progress,
					rng: frozen.rng,
					playerParalyzedTurnsRemaining: frozen.paralyzedTurnsRemaining,
					/* a landed freeze takes the run flag away (original Rogue's attack()) */
					playerRunFlag:
						frozen.paralyzedTurnsRemaining >
						progress.playerParalyzedTurnsRemaining
							? false
							: progress.playerRunFlag,
					died: progress.died || frozen.died,
				},
				events,
			),
		};
	},
};

/** Every other kind: one to-hit and damage roll per attack die, plus its own on-hit effect (enemyAttack.ts). */
/** An enemy's dice attack, and whether any of its attacks landed. */
type DiceAttackResult = EnemyActionResult & { readonly landed: boolean };

const deriveDiceAttackResult = (
	state: GameState,
	enemy: Enemy,
	actor: EnemyActor,
	progress: EnemyTurnProgress,
): DiceAttackResult => {
	const hit = deriveEnemyAttackResult(enemy, actor.hp, {
		playerHp: progress.playerHp,
		playerMaxHp: progress.playerMaxHp,
		playerStrength: progress.playerStrength,
		playerLevel: progress.playerLevel,
		playerExperience: progress.playerExperience,
		inventory: progress.inventory,
		rng: progress.rng,
		levelBonus: calculateEnemyLevelBonus(state.floor),
		playerRunFlag: progress.playerRunFlag,
		attackerName: toEnemyName(state, { ...enemy, ...actor.position }),
	});
	/* original Rogue's attack() never prints a hit or miss for an ice monster,
	 * cancelled or not (fight.c: `mp->t_type != 'I'`) — a cancelled one lands
	 * here, its 0x0 dice deal nothing and freeze nothing, silently */
	const events =
		enemy.kind === "ice-monster"
			? hit.events.filter(
					(event) =>
						event.type !== "player-hit" && event.type !== "enemy-attack-missed",
				)
			: hit.events;
	return {
		actor: { ...actor, hp: hit.enemyHp },
		progress: withEvents(
			{ ...progress, ...hit.target, died: progress.died || hit.died },
			events,
		),
		landed: hit.landed,
	};
};

/**
 * One action of an enemy standing next to the player. Whatever it does,
 * the player has been attacked — original Rogue's attack() ends the quiet
 * that natural healing waits for, even for a theft or a miss.
 */
export const deriveAdjacentActionResult = (
	state: GameState,
	enemy: Enemy,
	actor: EnemyActor,
	progress: EnemyTurnProgress,
): EnemyActionResult => {
	const action =
		(enemy.cancelled ? undefined : SPECIAL_ADJACENT_ACTIONS[enemy.kind]) ??
		deriveDiceAttackResult;
	const result = action(state, enemy, actor, {
		...progress,
		playerAttacked: true,
	});
	return result;
};
