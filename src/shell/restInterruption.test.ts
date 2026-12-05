import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { Enemy, GameState } from "../game/state.ts";
import { deriveGatedSession, isRestInterrupted } from "./restInterruption.ts";

const zombie = (x: number, y: number): Enemy => ({
	x,
	y,
	kind: "zombie",
	hp: 2,
	maxHp: 2,
	awake: false,
	speed: "normal",
	held: false,
	carried: [],
	mean: false,
	gazeUsed: false,
	confused: false,
	cancelled: false,
	invisible: false,
});

/* the arena is one lit room; its player stands at (4,4) */
const arena = (enemies: readonly Enemy[]): GameState => ({
	...buildArenaGameState(9, 9, 1),
	enemies,
});

const quietSession = { state: arena([]), replay: undefined };

describe("isRestInterrupted", () => {
	it("stops when an enemy comes into view", () => {
		expect(isRestInterrupted(arena([]), arena([zombie(6, 4)]))).toBe(true);
	});

	it("keeps going while the same enemies stay in view", () => {
		expect(
			isRestInterrupted(arena([zombie(6, 4)]), arena([zombie(5, 4)])),
		).toBe(false);
	});

	it("keeps going for an enemy still out of view", () => {
		const outside = { ...zombie(6, 4), invisible: true };
		expect(isRestInterrupted(arena([]), arena([outside]))).toBe(false);
	});

	it("stops when the player loses hit points (original Rogue's attack() clears the count)", () => {
		const before = arena([]);
		expect(
			isRestInterrupted(before, { ...before, playerHp: before.playerHp - 1 }),
		).toBe(true);
	});

	it("keeps going on a turn that heals", () => {
		const before = { ...arena([]), playerHp: 5 };
		expect(isRestInterrupted(before, { ...before, playerHp: 6 })).toBe(false);
	});
});

describe("deriveGatedSession", () => {
	const stopped = { session: quietSession, restInterrupted: true };

	it("drops a held rest or search once a rest was stopped", () => {
		expect(deriveGatedSession(stopped, { type: "wait" }, true)).toBe(stopped);
		expect(deriveGatedSession(stopped, { type: "search" }, true)).toBe(stopped);
	});

	it("plays a fresh press after a stop", () => {
		const next = deriveGatedSession(stopped, { type: "wait" }, false);
		expect(next.session.state.turnsOnCurrentFloor).toBe(
			quietSession.state.turnsOnCurrentFloor + 1,
		);
		expect(next.restInterrupted).toBe(false);
	});

	it("plays any other held key after a stop, and clears it", () => {
		const next = deriveGatedSession(
			stopped,
			{ type: "move", payload: { direction: "east" } },
			true,
		);
		expect(next.session.state.player.x).toBe(5);
		expect(next.restInterrupted).toBe(false);
	});

	it("lets a held rest go on while nothing comes", () => {
		const next = deriveGatedSession(
			{ session: quietSession, restInterrupted: false },
			{ type: "wait" },
			true,
		);
		expect(next.session.state.turnsOnCurrentFloor).toBe(
			quietSession.state.turnsOnCurrentFloor + 1,
		);
		expect(next.restInterrupted).toBe(false);
	});
});
