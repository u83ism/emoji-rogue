import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../initialState.ts";
import type { Enemy, GameState } from "../state.ts";
import { isKindRevealedByUse } from "./identification.ts";

/* a 9x5 arena — one lit room (1..7, 1..3) — the player at (4,2) */
const arena = (overrides: Partial<GameState> = {}): GameState => ({
	...buildArenaGameState(9, 5, 1),
	...overrides,
});

const zombie = (x: number, y: number, held = false): Enemy => ({
	x,
	y,
	kind: "zombie",
	hp: 5,
	maxHp: 5,
	awake: true,
	speed: "normal",
	held,
	carried: [],
	mean: true,
	gazeUsed: false,
	confused: false,
	cancelled: false,
	invisible: false,
});

describe("isKindRevealedByUse", () => {
	it("always names most potions and scrolls, never the ones whose effect cannot be seen", () => {
		const state = arena();
		expect(isKindRevealedByUse("heal-potion", state, state)).toBe(true);
		expect(isKindRevealedByUse("mapping-scroll", state, state)).toBe(true);
		expect(isKindRevealedByUse("restore-strength-potion", state, state)).toBe(
			false,
		);
		expect(isKindRevealedByUse("see-invisible-potion", state, state)).toBe(
			false,
		);
		expect(isKindRevealedByUse("enchant-armor-scroll", state, state)).toBe(
			false,
		);
		expect(isKindRevealedByUse("remove-curse-scroll", state, state)).toBe(
			false,
		);
	});

	it("never names a detect monster potion, even when it shows a monster out of sight (original Rogue's P_MFIND)", () => {
		const dark = arena({
			rooms: [{ x1: 1, y1: 1, x2: 7, y2: 3, dark: true, maze: false }],
			enemies: [zombie(7, 3)],
		});
		expect(isKindRevealedByUse("detect-monster-potion", dark, dark)).toBe(
			false,
		);
	});

	it("names a confusion potion unless the player was hallucinating", () => {
		const state = arena();
		expect(isKindRevealedByUse("confusion-potion", state, state)).toBe(true);
		const tripping = arena({ hallucinatingTurnsRemaining: 5 });
		expect(isKindRevealedByUse("confusion-potion", tripping, tripping)).toBe(
			false,
		);
	});

	it("names a hold monster scroll only when something froze, a teleport scroll only in another room", () => {
		const before = arena({ enemies: [zombie(5, 2)] });
		const frozen = { ...before, enemies: [zombie(5, 2, true)] };
		expect(isKindRevealedByUse("hold-monster-scroll", before, before)).toBe(
			false,
		);
		expect(isKindRevealedByUse("hold-monster-scroll", before, frozen)).toBe(
			true,
		);
		const corridor = { ...before, rooms: [] };
		expect(isKindRevealedByUse("teleport-scroll", before, before)).toBe(false);
		expect(isKindRevealedByUse("teleport-scroll", before, corridor)).toBe(true);
	});

	it("names a wand only when its effect shows, a ring never, and kinds without a hidden name always", () => {
		const state = arena();
		expect(isKindRevealedByUse("magic-missile-wand", state, state)).toBe(true);
		expect(isKindRevealedByUse("slow-wand", state, state)).toBe(false);
		expect(isKindRevealedByUse("teleport-wand", state, state)).toBe(false);
		expect(isKindRevealedByUse("stealth-ring", state, state)).toBe(false);
		expect(isKindRevealedByUse("food-ration", state, state)).toBe(true);
	});
});
