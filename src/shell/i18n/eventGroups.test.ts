import { describe, expect, it } from "vitest";
import { isDungeonEvent } from "./eventGroups.ts";

describe("isDungeonEvent", () => {
	it("claims the dungeon's own events and leaves the rest to formatEvent", () => {
		expect(isDungeonEvent({ type: "secret-door-found", payload: {} })).toBe(
			true,
		);
		expect(
			isDungeonEvent({ type: "player-flamed", payload: { damage: 2 } }),
		).toBe(false);
	});
});
