import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../game/events.ts";
import { isDungeonEvent } from "../eventGroups.ts";
import { formatDungeonEvent } from "./dungeonEventMessages.ts";

/** Narrows to a dungeon event, failing the test otherwise. */
const format = (event: GameEvent): string => {
	if (!isDungeonEvent(event)) {
		throw new Error(`${event.type} is not a dungeon event`);
	}
	return formatDungeonEvent(event);
};

describe("formatDungeonEvent", () => {
	it("words a trap as be_trapped() does, with the damage added", () => {
		expect(
			format({
				type: "trap-triggered",
				payload: { kind: "arrow", damage: 4 },
			}),
		).toBe("Oh no! An arrow shot you for 4 damage");
		expect(
			format({
				type: "trap-triggered",
				payload: { kind: "arrow", damage: 0 },
			}),
		).toBe("An arrow shoots past you");
		expect(format({ type: "trap-found", payload: { kind: "teleport" } })).toBe(
			"You found a teleport trap",
		);
	});

	it("says why the stairs could not be taken", () => {
		expect(
			format({
				type: "stairs-refused",
				payload: { reason: "no-stairs", direction: "down" },
			}),
		).toBe("I see no way down");
	});
});
