import { createRng } from "../../rng.ts";
import { TELEPORTATION_RING_CHANCE_DENOMINATOR } from "../balance.ts";
import { findWornRings } from "../items/rings/rings.ts";
import type { GameState } from "../state.ts";
import { deriveRandomTeleportState } from "../teleport.ts";

/**
 * Original Rogue's command(), after the daemons: each hand with a ring of
 * teleportation jumps the player to a random spot with a 1 in
 * TELEPORTATION_RING_CHANCE_DENOMINATOR chance (left hand first — the
 * first worn ring in pack order). A no-op, rng untouched, with no such
 * ring worn or the run over.
 */
export const deriveTeleportationRingTickState = (
	state: GameState,
): GameState => {
	if (state.status !== "playing") {
		return state;
	}
	return findWornRings(state.inventory)
		.filter((ring) => ring.kind === "teleportation-ring")
		.reduce((current) => {
			const rng = createRng(1).setState(current.rng);
			const jumps =
				rng.getUniformInt(0, TELEPORTATION_RING_CHANCE_DENOMINATOR - 1) === 0;
			const rolled = { ...current, rng: rng.getState() };
			return jumps
				? deriveRandomTeleportState(rolled, "teleportation-ring")
				: rolled;
		}, state);
};
