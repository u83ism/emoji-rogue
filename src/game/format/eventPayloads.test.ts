import { describe, expect, it } from "vitest";
import { isGameEvent } from "./eventPayloads.ts";

describe("isGameEvent", () => {
	it("accepts a known type with a valid payload", () => {
		expect(isGameEvent({ type: "secret-door-found", payload: {} })).toBe(true);
		expect(isGameEvent({ type: "player-flamed", payload: { damage: 3 } })).toBe(
			true,
		);
	});

	it("rejects an invalid payload for a known type", () => {
		expect(isGameEvent({ type: "player-flamed", payload: { damage: 0 } })).toBe(
			false,
		);
	});

	it("rejects an unknown type", () => {
		expect(isGameEvent({ type: "cheat-activated", payload: {} })).toBe(false);
	});

	it("rejects a malformed event", () => {
		expect(isGameEvent(null)).toBe(false);
		expect(isGameEvent({ type: 3, payload: {} })).toBe(false);
		expect(isGameEvent({ type: "secret-door-found" })).toBe(false);
	});
});
