import { describe, expect, it } from "vitest";
import {
	BEAR_TRAP_STUCK_TURNS,
	SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
} from "../balance.ts";
import { buildArenaGameState } from "../initialState.ts";
import type { GameState } from "../state.ts";
import { TRAP_SIDE_EFFECTS } from "./trapEffects.ts";

const arena = (): GameState => buildArenaGameState(9, 3, 1);

describe("TRAP_SIDE_EFFECTS", () => {
	it("holds the player in a bear trap", () => {
		const state = arena();
		expect(TRAP_SIDE_EFFECTS.bear?.(state, 0).stuckTurnsRemaining).toBe(
			state.stuckTurnsRemaining + BEAR_TRAP_STUCK_TURNS,
		);
	});

	it("puts the player to sleep in sleeping gas and takes the run flag away", () => {
		const slept = TRAP_SIDE_EFFECTS["sleeping-gas"]?.(
			{ ...arena(), playerRunFlag: true },
			0,
		);
		expect(slept?.paralyzedTurnsRemaining).toBe(
			SLEEPING_GAS_TRAP_PARALYSIS_DURATION,
		);
		expect(slept?.playerRunFlag).toBe(false);
	});

	it("drops a missed arrow on the player's tile, but only one per tile", () => {
		const state = arena();
		const dropped = TRAP_SIDE_EFFECTS.arrow?.(state, 0);
		expect(dropped?.items).toHaveLength(state.items.length + 1);
		expect(dropped && TRAP_SIDE_EFFECTS.arrow?.(dropped, 0)).toBe(dropped);
	});

	it("leaves the state alone for an arrow or a dart that hit nothing extra", () => {
		const state = arena();
		expect(TRAP_SIDE_EFFECTS.arrow?.(state, 3)).toBe(state);
		expect(TRAP_SIDE_EFFECTS.dart?.(state, 0)).toBe(state);
	});

	it("gives a mysterious-trap sensation and advances the rng", () => {
		const state = arena();
		const sensed = TRAP_SIDE_EFFECTS.mysterious?.(state, 0);
		expect(sensed?.events.at(-1)?.type).toBe("trap-mystery");
		expect(sensed?.rng).not.toEqual(state.rng);
	});
});
