import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import {
	createNewSession,
	deriveNextSession,
	toResumedSession,
} from "./session.ts";

describe("createNewSession", () => {
	it("records a replay from the given seed, on original Rogue's 80x24 level", () => {
		const session = createNewSession(42, "ゆうやみ");
		expect(session.replay).toEqual({
			width: 80,
			height: 24,
			seed: 42,
			actions: [],
		});
		expect(session.state.status).toBe("playing");
		expect(session.state.playerName).toBe("ゆうやみ");
	});

	it("is the same dungeon for the same seed", () => {
		expect(createNewSession(7, "ゆうやみ").state).toEqual(
			createNewSession(7, "ゆうやみ").state,
		);
	});
});

describe("toResumedSession", () => {
	it("leaves a resumed run unrecorded", () => {
		const state = buildArenaGameState(5, 4, 1);
		expect(toResumedSession(state)).toEqual({ state, replay: undefined });
	});
});

describe("deriveNextSession", () => {
	const state = buildArenaGameState(5, 4, 1);
	const action = { type: "wait" } as const;

	it("advances the state via the reducer", () => {
		const next = deriveNextSession({ state, replay: undefined }, action);
		expect(next.state).not.toBe(state);
	});

	it("appends to the replay when one is being recorded", () => {
		const replay = { width: 5, height: 4, seed: 1, actions: [] };
		const next = deriveNextSession({ state, replay }, action);
		expect(next.replay).toEqual({ ...replay, actions: [action] });
	});

	it("leaves the replay undefined for a resumed (unrecorded) session", () => {
		const next = deriveNextSession({ state, replay: undefined }, action);
		expect(next.replay).toBeUndefined();
	});
});
