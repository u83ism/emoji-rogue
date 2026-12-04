import { createRng } from "../../rng.ts";
import {
	FAINT_CHANCE_PERCENT,
	FAINT_TURNS_MAX,
	FAINT_TURNS_MIN,
	PLAYER_HUNGER_WARNING_THRESHOLD,
	PLAYER_WEAK_THRESHOLD,
	RING_FOOD_USE,
	STARVATION_TURNS,
} from "../balance.ts";
import { buildEventLog, type GameEvent } from "../events.ts";
import { findWornRings } from "../items/rings/rings.ts";
import type { GameState } from "../state.ts";

/**
 * Original Rogue's hungry_state, which io.c's status() shows as
 * "" / "Hungry" / "Weak" / "Faint". It is kept, not read off playerFood:
 * stomach() sets it only as food crosses a threshold going down or the
 * player faints, and eat() puts it back to "fed" — so two slow digestion
 * rings nudging the food back up do not clear it, and "faint" comes with the
 * first faint rather than with an empty stomach.
 */
export const HUNGER_STAGES = ["fed", "hungry", "weak", "faint"] as const;
export type HungerStage = (typeof HUNGER_STAGES)[number];

/**
 * A turn with an empty stomach, as in original Rogue's stomach(): playerFood
 * keeps counting down below zero, and the turn after it has passed
 * -STARVATION_TURNS the player starves to death (player-died, by: "hunger"). Until then every
 * turn the player is not already out cold rolls FAINT_CHANCE_PERCENT (on
 * state.rng) to faint for FAINT_TURNS_MIN..MAX turns — the same
 * paralyzedTurnsRemaining a paralysis potion sets.
 */
const deriveStarvationTurnState = (state: GameState): GameState => {
	if (state.playerFood < -STARVATION_TURNS) {
		return {
			...state,
			playerHp: 0,
			status: "dead",
			events: buildEventLog(state.events, [
				{ type: "player-died", payload: { by: "hunger" } },
			]),
		};
	}
	const playerFood = state.playerFood - 1;
	if (state.paralyzedTurnsRemaining > 0) {
		return { ...state, playerFood };
	}
	const rng = createRng(1).setState(state.rng);
	if (rng.getUniformInt(0, 99) >= FAINT_CHANCE_PERCENT) {
		return { ...state, playerFood, rng: rng.getState() };
	}
	const turns = rng.getUniformInt(FAINT_TURNS_MIN, FAINT_TURNS_MAX);
	return {
		...state,
		playerFood,
		paralyzedTurnsRemaining: turns,
		frozen: false,
		hungerStage: "faint",
		/* stomach(): only a change of hunger stage takes the run flag away */
		playerRunFlag: state.hungerStage === "faint" ? state.playerRunFlag : false,
		rng: rng.getState(),
		events: buildEventLog(state.events, [
			{ type: "player-fainted", payload: { turns } },
		]),
	};
};

/**
 * One hunger tick, original Rogue's stomach() daemon: playerFood drops by 1
 * (0 while carrying the amulet) plus what each worn ring uses
 * (RING_FOOD_USE — a slow digestion ring saves the 1 half the time), with
 * a one-time player-hungry warning the
 * turn it crosses PLAYER_HUNGER_WARNING_THRESHOLD going down and a one-time
 * player-weak warning at PLAYER_WEAK_THRESHOLD (only a warning: original
 * Rogue's Weak stage changes nothing in combat). With nothing left it
 * becomes deriveStarvationTurnState instead. A no-op once the run is no longer
 * playing — called after combat/movement resolves each turn-consuming
 * action, so a death from an enemy this same turn must not also take a
 * hunger tick.
 *
 * Only a ring with a chance in RING_FOOD_USE rolls state.rng; without one
 * an ordinary (not starving) tick never touches it.
 */
export const deriveHungerTickState = (state: GameState): GameState => {
	if (state.status !== "playing") {
		return state;
	}
	if (state.playerFood <= 0) {
		return deriveStarvationTurnState(state);
	}

	const rng = createRng(1).setState(state.rng);
	let rolled = false;
	/* original Rogue's stomach(): ring_eat(LEFT) + ring_eat(RIGHT) + 1 - amulet */
	let cost = state.hasAmulet ? 0 : 1;
	for (const ring of findWornRings(state.inventory)) {
		const use = RING_FOOD_USE[ring.kind];
		let eat = use;
		if (use < 0) {
			eat = rng.getUniformInt(0, -use - 1) === 0 ? 1 : 0;
			rolled = true;
		}
		cost += ring.kind === "sustenance-ring" ? -eat : eat;
	}
	const rngState = rolled ? rng.getState() : state.rng;

	const playerFood = state.playerFood - cost;
	const events: GameEvent[] = [];
	let hungerStage = state.hungerStage;
	/* stomach()'s else-if: Weak is checked first, so one tick sets one stage */
	if (
		state.playerFood > PLAYER_WEAK_THRESHOLD &&
		playerFood <= PLAYER_WEAK_THRESHOLD
	) {
		hungerStage = "weak";
		events.push({ type: "player-weak", payload: {} });
	} else if (
		state.playerFood > PLAYER_HUNGER_WARNING_THRESHOLD &&
		playerFood <= PLAYER_HUNGER_WARNING_THRESHOLD
	) {
		hungerStage = "hungry";
		events.push({ type: "player-hungry", payload: {} });
	}
	if (cost === 0 && rngState === state.rng) {
		return state;
	}
	return {
		...state,
		playerFood,
		hungerStage,
		/* only a change of hunger stage (stomach()) takes the run flag away */
		playerRunFlag:
			hungerStage === state.hungerStage ? state.playerRunFlag : false,
		rng: rngState,
		events: buildEventLog(state.events, events),
	};
};
