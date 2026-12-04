import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../initialState.ts";
import type { GameState } from "../state.ts";
import {
	deriveStatusCountdownTicksState,
	deriveTimedPotionState,
} from "./statusCountdowns.ts";

const COUNTDOWNS = [
	["confusedTurnsRemaining", "confusion-faded"],
	["levitationTurnsRemaining", "levitation-faded"],
	["blindTurnsRemaining", "blindness-faded"],
	["paralyzedTurnsRemaining", "paralysis-faded"],
	["detectMonstersTurnsRemaining", "detect-monsters-faded"],
	["hallucinatingTurnsRemaining", "hallucination-faded"],
] as const;

describe("deriveTimedPotionState", () => {
	it("a status already running is lengthened, not restarted (original Rogue's lengthen())", () => {
		const confused = {
			...buildArenaGameState(5, 5, 1),
			confusedTurnsRemaining: 7,
		};
		const next = deriveTimedPotionState(confused, "confusion-potion");
		const [event] = next.events;
		if (event?.type !== "player-confused") {
			throw new Error("expected player-confused");
		}
		expect(next.confusedTurnsRemaining).toBe(7 + event.payload.turns);
		/* spread(20): 19 or 20 */
		expect([19, 20]).toContain(event.payload.turns);
	});
});

describe("deriveStatusCountdownTicksState", () => {
	it("a paralysis wearing off turns the player's run flag on (original Rogue's \"you can move again\")", () => {
		const state = {
			...buildArenaGameState(5, 5, 1),
			paralyzedTurnsRemaining: 1,
			playerRunFlag: false,
		};
		expect(deriveStatusCountdownTicksState(state).playerRunFlag).toBe(true);
		const still = { ...state, paralyzedTurnsRemaining: 2 };
		expect(deriveStatusCountdownTicksState(still).playerRunFlag).toBe(false);
	});

	it("is a no-op (same reference) when no countdown is active", () => {
		const state = buildArenaGameState(5, 5, 1);
		expect(deriveStatusCountdownTicksState(state)).toBe(state);
	});

	describe.each(COUNTDOWNS)("%s", (field, fadedEventType) => {
		it("counts down by one without firing an event above 0", () => {
			const state: GameState = { ...buildArenaGameState(5, 5, 1), [field]: 3 };
			const next = deriveStatusCountdownTicksState(state);
			expect(next[field]).toBe(2);
			expect(next.events).toEqual([]);
		});

		it("fires its faded event the turn it reaches 0", () => {
			const state: GameState = { ...buildArenaGameState(5, 5, 1), [field]: 1 };
			const next = deriveStatusCountdownTicksState(state);
			expect(next[field]).toBe(0);
			expect(next.events).toEqual([{ type: fadedEventType, payload: {} }]);
		});

		it("never touches rng — the countdown itself is deterministic", () => {
			const state: GameState = { ...buildArenaGameState(5, 5, 1), [field]: 5 };
			expect(deriveStatusCountdownTicksState(state).rng).toEqual(state.rng);
		});

		it("is a no-op once the run is no longer playing", () => {
			const state: GameState = {
				...buildArenaGameState(5, 5, 1),
				[field]: 3,
				status: "dead",
			};
			expect(deriveStatusCountdownTicksState(state)).toBe(state);
		});
	});

	it("ticks every active countdown in the same turn, fading in field order", () => {
		const state: GameState = {
			...buildArenaGameState(5, 5, 1),
			confusedTurnsRemaining: 1,
			blindTurnsRemaining: 4,
			hallucinatingTurnsRemaining: 1,
		};
		const next = deriveStatusCountdownTicksState(state);
		expect(next.confusedTurnsRemaining).toBe(0);
		expect(next.blindTurnsRemaining).toBe(3);
		expect(next.hallucinatingTurnsRemaining).toBe(0);
		expect(next.events).toEqual([
			{ type: "confusion-faded", payload: {} },
			{ type: "hallucination-faded", payload: {} },
		]);
	});
});

describe("every timed status field", () => {
	/*
	 * Tripwire (docs/review-2026-12-02.md, ④): the statuses stay separate
	 * GameState fields, re-evaluated 2026-12-02 — original Rogue 5.4's set is
	 * complete and the ticking is already table-driven. A new
	 * `*TurnsRemaining` field must count down here too, or be listed below
	 * with the reason it doesn't.
	 */
	const NOT_PER_TURN: readonly string[] = [
		/* a bear trap's hold counts move attempts, not turns (deriveNextTurnState) */
		"stuckTurnsRemaining",
	];

	it("counts down by one each turn and logs that it faded", () => {
		const base = buildArenaGameState(5, 5, 1);
		const fields = Object.keys(base).filter(
			(key) => key.endsWith("TurnsRemaining") && !NOT_PER_TURN.includes(key),
		);
		expect(fields.length).toBeGreaterThanOrEqual(8);
		for (const field of fields) {
			const next = deriveStatusCountdownTicksState({ ...base, [field]: 1 });
			expect(Reflect.get(next, field), field).toBe(0);
			expect(next.events.length, field).toBe(base.events.length + 1);
		}
	});
});
