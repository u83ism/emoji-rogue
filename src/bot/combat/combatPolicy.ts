import {
	canStepBetween,
	DIRECTION_VALUES,
	DIRECTION_VECTORS,
	isWithinReach,
} from "../../game/directions.ts";
import type { Action, Direction, GameState } from "../../game/state.ts";
import type { BotKnowledge } from "../perception/knowledge.ts";
import { isFightTooRisky } from "./fightOdds.ts";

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
 * that may still be asleep when waking it would be too risky (fightOdds.ts)
 * or cannot be judged at all, as when hallucinating.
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
			(enemy.awake ||
				(state.hallucinatingTurnsRemaining === 0 &&
					!isFightTooRisky(state, [enemy]))),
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

const OPPOSITE: Readonly<Record<Direction, Direction>> = {
	north: "south",
	south: "north",
	west: "east",
	east: "west",
	northwest: "southeast",
	southeast: "northwest",
	northeast: "southwest",
	southwest: "northeast",
};

/** What the bot does while blind: its action, and the way it is pacing. */
export interface BlindDecision {
	readonly action: Action;
	readonly direction: Direction | undefined;
}

/**
 * A blind player's way of fighting what it cannot see: pace back and forth
 * along the floor it saw before going blind — on in `direction` while the
 * way is open, back the other way at a wall. A step onto an unseen monster
 * is a blow, so a monster in the way gets struck until it falls, and the
 * pacing goes on. With no known floor around, it waits where it stands.
 */
export const decideBlindStep = (
	state: GameState,
	knowledge: BotKnowledge,
	direction: Direction | undefined,
): BlindDecision => {
	const isOpen = (candidate: Direction): boolean => {
		const [dx, dy] = DIRECTION_VECTORS[candidate];
		const tile = { x: state.player.x + dx, y: state.player.y + dy };
		return (
			knowledge.knownTerrain[tile.x]?.[tile.y] === 0 &&
			canStepBetween(knowledge.knownTerrain, state.player, tile)
		);
	};
	const next = [
		...(direction === undefined ? [] : [direction, OPPOSITE[direction]]),
		...DIRECTION_VALUES,
	].find(isOpen);
	return next === undefined
		? { action: { type: "search" }, direction: undefined }
		: {
				action: { type: "move", payload: { direction: next } },
				direction: next,
			};
};
