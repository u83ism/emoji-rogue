import {
	canStepBetween,
	DIRECTION_VALUES,
	DIRECTION_VECTORS,
	isWithinReach,
} from "../../game/directions.ts";
import type { Direction, GameState } from "../../game/state.ts";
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
