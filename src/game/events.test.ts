import { describe, expect, it } from "vitest";
import {
	buildEventLog,
	deriveStateWithEvents,
	EVENT_LOG_LIMIT,
	type GameEvent,
	withEvents,
} from "./events.ts";
import { buildArenaGameState } from "./initialState.ts";

const hit = (damage: number): GameEvent => ({
	type: "player-hit",
	payload: { by: "zombie", damage },
});

describe("buildEventLog", () => {
	it("appends new events after the existing ones", () => {
		expect(buildEventLog([hit(1)], [hit(2), hit(3)])).toEqual([
			hit(1),
			hit(2),
			hit(3),
		]);
	});

	it("returns the log unchanged (same reference) when nothing is appended", () => {
		const log = [hit(1)];
		expect(buildEventLog(log, [])).toBe(log);
	});

	it("drops the oldest entries past the cap", () => {
		const full: GameEvent[] = [];
		for (let i = 0; i < EVENT_LOG_LIMIT; i++) {
			full.push(hit(i));
		}
		const capped = buildEventLog(full, [hit(999)]);
		expect(capped.length).toBe(EVENT_LOG_LIMIT);
		expect(capped[0]).toEqual(hit(1)); /* oldest entry dropped */
		expect(capped[capped.length - 1]).toEqual(hit(999));
	});
});

describe("deriveStateWithEvents", () => {
	it("appends the events to the state's log and keeps the rest of the state", () => {
		const state = buildArenaGameState(5, 5, 1);
		const next = deriveStateWithEvents(state, [hit(4)]);
		expect(next.events.at(-1)).toEqual(hit(4));
		expect(next.events.length).toBe(state.events.length + 1);
		expect({ ...next, events: state.events }).toEqual(state);
	});
});

describe("withEvents", () => {
	it("keeps the same holder when there is nothing to add", () => {
		const holder = { events: [hit(1)], other: 7 };
		expect(withEvents(holder, [])).toBe(holder);
	});

	it("appends after the events already there, past the log's window, keeping the rest", () => {
		const many = Array.from({ length: EVENT_LOG_LIMIT }, (_, index) =>
			hit(index),
		);
		const next = withEvents({ events: many, other: 7 }, [hit(99)]);
		expect(next.events).toEqual([...many, hit(99)]);
		expect(next.other).toBe(7);
	});
});
