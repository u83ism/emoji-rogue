import { rollIsWithinPercent, stepUniform } from "../../rng.ts";
import {
	FOOD_AWFUL_CHANCE_PERCENT,
	FOOD_RATION_RESTORE_MAX,
	FOOD_RATION_RESTORE_MIN,
	PLAYER_MAX_FOOD,
} from "../balance.ts";
import { deriveExperienceGainState } from "../combat/experience.ts";
import { buildEventLog, type FoodKind } from "../events.ts";
import type { GameState } from "../state.ts";

/**
 * Eating a food ration or the fruit, as in original Rogue's eat(): a starving stomach
 * (playerFood below 0) first comes back to 0, then gains
 * FOOD_RATION_RESTORE_MIN..MAX (rolled on state.rng), capped at
 * PLAYER_MAX_FOOD, the same for both (what does not fit is simply lost),
 * and the hunger stage goes back to "fed". Then FOOD_AWFUL_CHANCE_PERCENT of the time a ration tastes
 * awful, which is worth 1 experience (and whatever level-up that brings —
 * check_level()). Consumption from inventory happens in the dispatcher
 * (items/use.ts).
 */
export const deriveUseFoodState = (
	state: GameState,
	kind: FoodKind,
): GameState => {
	const roll = stepUniform(state.rng);
	const restoreAmount =
		FOOD_RATION_RESTORE_MIN +
		Math.floor(
			roll.value * (FOOD_RATION_RESTORE_MAX - FOOD_RATION_RESTORE_MIN + 1),
		);
	const playerFood = Math.min(
		PLAYER_MAX_FOOD,
		Math.max(0, state.playerFood) + restoreAmount,
	);
	/* the fruit is always yummy: only a ration rolls its taste */
	const tasteRoll =
		kind === "food-ration"
			? rollIsWithinPercent(roll.state, FOOD_AWFUL_CHANCE_PERCENT)
			: undefined;
	const awful = tasteRoll?.isWithin === true;
	const eaten: GameState = {
		...state,
		playerFood,
		hungerStage: "fed",
		rng: tasteRoll?.state ?? roll.state,
		events: buildEventLog(state.events, [
			{
				type: "player-ate",
				payload: { kind, awful },
			},
		]),
	};
	return awful ? deriveExperienceGainState(eaten, 1) : eaten;
};
