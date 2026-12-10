import { describe, expect, it } from "vitest";
import { ENEMY_KIND_VALUES } from "../events.ts";
import {
	pickHallucinated,
	pickHallucinatedEnemyKind,
} from "./hallucination.ts";

describe("pickHallucinated", () => {
	it("picks the same choice for the same position and turn", () => {
		const choices = ["a", "b", "c"] as const;
		const first = pickHallucinated({ x: 4, y: 2 }, 9, choices);
		expect(choices).toContain(first);
		expect(pickHallucinated({ x: 4, y: 2 }, 9, choices)).toBe(first);
	});
});

describe("pickHallucinatedEnemyKind", () => {
	it("is some monster, a different one from turn to turn", () => {
		const kinds = new Set(
			Array.from({ length: 10 }, (_, turn) =>
				pickHallucinatedEnemyKind({ x: 3, y: 5 }, turn),
			),
		);
		for (const kind of kinds) {
			expect(ENEMY_KIND_VALUES).toContain(kind);
		}
		expect(kinds.size).toBeGreaterThan(1);
	});
});
