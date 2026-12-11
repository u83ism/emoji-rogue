import {
	canStepBetween,
	DIRECTION_VALUES,
	DIRECTION_VECTORS,
	isWithinReach,
} from "../game/directions.ts";
import type { WeaponKind } from "../game/events.ts";
import type { Direction, GameState, Position } from "../game/state.ts";
import { isFightTooRisky } from "./fightOdds.ts";
import type { BotKnowledge, SeenEnemy } from "./knowledge.ts";

/** The weapons worth throwing: the ones that need no launcher and hit harder thrown than a punch — best first. */
const THROW_PREFERENCE_ORDER: readonly WeaponKind[] = [
	"shuriken",
	"spear",
	"dagger",
	"dart",
];

/**
 * The direction from the player straight along a row, column or diagonal to
 * `target` with nothing known in between (no wall seen, no monster seen) —
 * the only throws that can reach it, as a missile flies where it is aimed
 * (throw.ts).
 */
const findClearThrowDirection = (
	state: GameState,
	knowledge: BotKnowledge,
	target: Position,
): Direction | undefined => {
	const deltaX = Math.sign(target.x - state.player.x);
	const deltaY = Math.sign(target.y - state.player.y);
	const straight =
		deltaX === 0 ||
		deltaY === 0 ||
		Math.abs(target.x - state.player.x) === Math.abs(target.y - state.player.y);
	if (!straight) {
		return undefined;
	}
	const direction = DIRECTION_VALUES.find((candidate) => {
		const [stepX, stepY] = DIRECTION_VECTORS[candidate];
		return stepX === deltaX && stepY === deltaY;
	});
	if (direction === undefined) {
		return undefined;
	}
	let x = state.player.x + deltaX;
	let y = state.player.y + deltaY;
	while (x !== target.x || y !== target.y) {
		const blocked =
			knowledge.knownTerrain[x]?.[y] !== 0 ||
			knowledge.enemies.some((enemy) => enemy.x === x && enemy.y === y);
		if (blocked) {
			return undefined;
		}
		x += deltaX;
		y += deltaY;
	}
	return direction;
};

/** Which held weapon to throw, and in which direction. */
export interface ThrowDecision {
	readonly itemId: number;
	readonly direction: Direction;
}

const findNearestAwakeEnemy = (
	state: GameState,
	knowledge: BotKnowledge,
): SeenEnemy | undefined =>
	[...knowledge.enemies]
		.filter((enemy) => enemy.awake && !enemy.held)
		.sort(
			(first, second) =>
				Math.max(
					Math.abs(first.x - state.player.x),
					Math.abs(first.y - state.player.y),
				) -
				Math.max(
					Math.abs(second.x - state.player.x),
					Math.abs(second.y - state.player.y),
				),
		)[0];

/**
 * A missile worth throwing this turn and where: the nearest monster in
 * sight known to be awake, two or more tiles away, straight in line with a
 * clear flight (findClearThrowDirection), and the first held, unwielded
 * weapon of THROW_PREFERENCE_ORDER.
 */
export const decideWeaponToThrow = (
	state: GameState,
	knowledge: BotKnowledge,
): ThrowDecision | undefined => {
	const target = findNearestAwakeEnemy(state, knowledge);
	if (target === undefined) {
		return undefined;
	}
	const distance = Math.max(
		Math.abs(target.x - state.player.x),
		Math.abs(target.y - state.player.y),
	);
	if (distance < 2) {
		return undefined;
	}
	const direction = findClearThrowDirection(state, knowledge, target);
	if (direction === undefined) {
		return undefined;
	}
	for (const weaponKind of THROW_PREFERENCE_ORDER) {
		const held = state.inventory.find(
			(item) =>
				item.kind === "weapon" &&
				item.weaponKind === weaponKind &&
				!item.equipped,
		);
		if (held !== undefined) {
			return { itemId: held.itemId, direction };
		}
	}
	return undefined;
};

/** The bot stops to heal while its HP is below this share of max HP (numerator / denominator). */
const REST_HP_NUMERATOR = 2;
const REST_HP_DENOMINATOR = 3;

/**
 * Whether to stand still this turn and let natural healing work
 * (turnEnd/regeneration.ts): HP is below two thirds of max, no monster in
 * sight is known to be awake (one that is will come to the player — better
 * met moving than waited for), and the bot is not weak with hunger. The
 * bot rests by searching, which may turn up a secret door on the way.
 */
export const shouldRestToHeal = (
	state: GameState,
	knowledge: BotKnowledge,
): boolean =>
	state.playerHp * REST_HP_DENOMINATOR <
		state.playerMaxHp * REST_HP_NUMERATOR &&
	(state.hungerStage === "fed" || state.hungerStage === "hungry") &&
	knowledge.enemies.every((enemy) => !enemy.awake);

/**
 * The direction of a monster in sight within reach to strike, if any —
 * leaving out one held by a hold monster scroll (a blow frees it) and one
 * that may still be asleep when waking it would be too risky (fightOdds.ts).
 * Attacking takes priority over walking on: an awake monster next to the
 * player strikes every turn whatever the player does.
 */
export const findAdjacentEnemyDirection = (
	state: GameState,
	knowledge: BotKnowledge,
): Direction | undefined => {
	const target = knowledge.enemies.find(
		(enemy) =>
			isWithinReach(state.terrain, state.player, enemy) &&
			!enemy.held &&
			(enemy.awake || !isFightTooRisky(state, [enemy])),
	);
	if (target === undefined) {
		return undefined;
	}
	return DIRECTION_VALUES.find((direction) => {
		const [dx, dy] = DIRECTION_VECTORS[direction];
		return (
			state.player.x + dx === target.x &&
			state.player.y + dy === target.y &&
			canStepBetween(state.terrain, state.player, target)
		);
	});
};
