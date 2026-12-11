import { calculateEnemyLevelBonus } from "../../game/balance.ts";
import { ENEMY_STATS } from "../../game/enemies/enemyStats.ts";
import type { EnemyKind, EnemyName, GameEvent } from "../../game/events.ts";
import type { EnemySpeed, GameState, Position } from "../../game/state.ts";
import {
	canSeeInvisible,
	findVisibleEnemies,
	toEnemyName,
} from "../../game/vision.ts";

/**
 * A monster as the player sees it: where it is, what it looks like, and
 * what its behavior has given away. Never the Enemy record itself — its HP
 * and sleep are hidden, so the bot works from estimates (knowledge.ts's
 * deriveNextBotKnowledge).
 */
export interface SeenEnemy {
	readonly x: number;
	readonly y: number;
	readonly kind: EnemyKind;
	readonly speed: EnemySpeed;
	/** Stopped by the player's own hold monster scroll. */
	readonly held: boolean;
	/** Cancelled by the player's own wand. */
	readonly cancelled: boolean;
	/** Seen moving or fighting since it came into view — a still one may be asleep. */
	readonly awake: boolean;
	/** Turns in a row it has stood on this tile. */
	readonly stillTurns: number;
	/** The damage the log says the player has dealt it. */
	readonly damageTaken: number;
	/** Its HP as the player can guess it: its kind's level d8 on average, less the damage dealt (at least 1). */
	readonly estimatedHp: number;
}

const AVERAGE_D8 = 4.5;

const calculateEstimatedHp = (
	state: GameState,
	kind: EnemyKind,
	damageTaken: number,
): number =>
	Math.max(
		1,
		(ENEMY_STATS[kind].level + calculateEnemyLevelBonus(state.floor)) *
			AVERAGE_D8 -
			damageTaken,
	);

const chebyshevDistance = (left: Position, right: Position): number =>
	Math.max(Math.abs(left.x - right.x), Math.abs(left.y - right.y));

/** The damage the new log entries say the player dealt to a monster that looks like `name`. */
const sumDamageDealt = (
	newEvents: readonly GameEvent[],
	name: EnemyName | undefined,
): number =>
	newEvents.reduce((total, event) => {
		switch (event.type) {
			case "enemy-hit":
			case "missile-hit":
			case "wand-struck":
			case "bolt-hit":
				return name === undefined || event.payload.target === name
					? total + event.payload.damage
					: total;
			default:
				return total;
		}
	}, 0);

/** Whether the new log entries show a monster that looks like `name` (any, when undefined) fighting the player. */
const hasFought = (
	newEvents: readonly GameEvent[],
	name: EnemyName | undefined,
): boolean =>
	newEvents.some(
		(event) =>
			((event.type === "player-hit" || event.type === "enemy-attack-missed") &&
				(name === undefined || event.payload.by === name)) ||
			((event.type === "enemy-hit" || event.type === "player-attack-missed") &&
				(name === undefined || event.payload.target === name)),
	);

/**
 * The monsters in sight now, each matched to the closest sighting of the
 * same look from last turn (within two tiles — a hasted one moves twice):
 * moving or fighting marks it awake, and the damage the log reports for it
 * is added to what it has taken. A disguised xeroc is not seen as a monster.
 * While hallucinating, every monster looks like a different one each turn,
 * so sightings are matched by place alone and any log entry may be its.
 */
export const deriveSeenEnemies = (
	state: GameState,
	previous: readonly SeenEnemy[],
	newEvents: readonly GameEvent[],
): readonly SeenEnemy[] => {
	const unmatched = [...previous];
	const seesInvisible = canSeeInvisible(state);
	const hallucinating = state.hallucinatingTurnsRemaining > 0;
	return findVisibleEnemies(state)
		.filter(
			(enemy) =>
				enemy.disguise === undefined && (!enemy.invisible || seesInvisible),
		)
		.flatMap((enemy): SeenEnemy[] => {
			const kind = toEnemyName(state, enemy);
			if (kind === "something") {
				return [];
			}
			const candidates = unmatched
				.filter(
					(sighting) =>
						(hallucinating || sighting.kind === kind) &&
						chebyshevDistance(sighting, enemy) <= 2,
				)
				.sort(
					(first, second) =>
						chebyshevDistance(first, enemy) - chebyshevDistance(second, enemy),
				);
			const match = candidates[0];
			if (match !== undefined) {
				unmatched.splice(unmatched.indexOf(match), 1);
			}
			const moved =
				match !== undefined && (match.x !== enemy.x || match.y !== enemy.y);
			const nextToPlayer = chebyshevDistance(enemy, state.player) === 1;
			const logName = hallucinating ? undefined : kind;
			const fought = nextToPlayer && hasFought(newEvents, logName);
			const damageTaken =
				(match?.damageTaken ?? 0) +
				(nextToPlayer || match !== undefined
					? sumDamageDealt(newEvents, logName)
					: 0);
			return [
				{
					x: enemy.x,
					y: enemy.y,
					kind,
					speed: enemy.speed,
					held: enemy.held,
					cancelled: enemy.cancelled,
					awake: (match?.awake ?? false) || moved || fought,
					stillTurns: moved || match === undefined ? 0 : match.stillTurns + 1,
					damageTaken,
					estimatedHp: calculateEstimatedHp(state, kind, damageTaken),
				},
			];
		});
};
