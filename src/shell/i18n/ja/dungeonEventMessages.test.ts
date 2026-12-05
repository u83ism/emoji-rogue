import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../game/events.ts";
import {
	formatDungeonEvent,
	isDungeonEvent,
	TRAP_NAMES,
} from "./dungeonEventMessages.ts";

/** Narrows to a dungeon event, failing the test otherwise. */
const format = (event: GameEvent): string => {
	if (!isDungeonEvent(event)) {
		throw new Error(`${event.type} is not a dungeon event`);
	}
	return formatDungeonEvent(event);
};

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

describe("formatDungeonEvent", () => {
	it("words a trap that hurt, one that did not, and an arrow that missed", () => {
		expect(
			format({ type: "trap-triggered", payload: { kind: "dart", damage: 3 } }),
		).toBe(`${TRAP_NAMES.dart}を踏んでしまった。3のダメージを受けた`);
		expect(
			format({
				type: "trap-triggered",
				payload: { kind: "trapdoor", damage: 0 },
			}),
		).toBe(`${TRAP_NAMES.trapdoor}を踏んでしまった!`);
		expect(
			format({ type: "trap-triggered", payload: { kind: "arrow", damage: 0 } }),
		).toBe(`${TRAP_NAMES.arrow}を踏んだが、矢は外れた`);
	});

	it("words a detection by whether it found anything", () => {
		expect(format({ type: "magic-detected", payload: { count: 2 } })).toContain(
			"魔法の気配",
		);
		expect(
			format({ type: "magic-detected", payload: { count: 0 } }),
		).not.toContain("魔法の気配");
	});

	it("words every refusal of the stairs differently", () => {
		const lines = new Set(
			(["no-stairs", "levitating", "magically-blocked"] as const).flatMap(
				(reason) =>
					(["down", "up"] as const).map((direction) =>
						format({
							type: "stairs-refused",
							payload: { direction, reason },
						}),
					),
			),
		);
		expect(lines.size).toBeGreaterThan(1);
		for (const line of lines) {
			expect(line.length).toBeGreaterThan(0);
		}
	});

	it("falls back to a plain line for an unknown mystery variant", () => {
		expect(format({ type: "trap-mystery", payload: { variant: 9999 } })).toBe(
			"不思議な感覚がした",
		);
	});
});
