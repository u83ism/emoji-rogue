import { describe, expect, it } from "vitest";
import { buildReplayGameState } from "../game/format/replay.ts";
import { buildArenaGameState } from "../game/initialState.ts";
import type { Action } from "../game/state.ts";
import { createNewSession, deriveNextSession } from "./session.ts";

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

	it("leaves the suspend save out of the replay", () => {
		const replay = { width: 5, height: 4, seed: 1, actions: [] };
		const next = deriveNextSession({ state, replay }, { type: "save" });
		expect(next.state.status).toBe("suspended");
		expect(next.replay).toEqual(replay);
	});

	it("replays a run saved and resumed midway as the run it was", () => {
		const moves: readonly Action[] = [
			{ type: "move", payload: { direction: "west" } },
			{ type: "search" },
			{ type: "move", payload: { direction: "north" } },
			{ type: "wait" },
		];
		const advance = (from: ReturnType<typeof createNewSession>) =>
			moves.reduce(deriveNextSession, from);
		const beforeSave = advance(createNewSession(42, "ゆうやみ"));
		const suspended = deriveNextSession(beforeSave, { type: "save" });
		/* what つづきから resumes: the save is written back as "playing" (app.tsx) */
		const resumed = {
			...suspended,
			state: { ...suspended.state, status: "playing" as const },
		};
		const finished = advance(resumed);
		if (finished.replay === undefined) {
			throw new Error("a new run records a replay");
		}
		expect(finished.replay.actions).toHaveLength(moves.length * 2);
		/* the replay does not record the name (it is not part of a turn) */
		expect({
			...buildReplayGameState(finished.replay),
			playerName: "ゆうやみ",
		}).toEqual(finished.state);
	});
});
