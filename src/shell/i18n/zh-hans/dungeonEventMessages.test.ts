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
	it("words a trap that hurt and an arrow that missed", () => {
		expect(
			format({ type: "trap-triggered", payload: { kind: "arrow", damage: 4 } }),
		).toBe("踩到了箭矢陷阱，受到4点伤害");
		expect(
			format({ type: "trap-triggered", payload: { kind: "arrow", damage: 0 } }),
		).toBe("踩到了箭矢陷阱，但没有射中");
	});
});
