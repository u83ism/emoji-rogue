import { describe, expect, it } from "vitest";
import {
	FLOOR_ARRIVAL_MS,
	FLOOR_DECORATION_GLYPHS,
	pickFloorDecoration,
	toFloorArrivalFrame,
} from "./floorArrival.ts";

describe("toFloorArrivalFrame", () => {
	it("fades the name in, holds it, fades it out, then brings the map in", () => {
		expect(toFloorArrivalFrame(0)).toEqual({ kind: "name", opacity: 0 });
		expect(toFloorArrivalFrame(150)).toEqual({ kind: "name", opacity: 0.5 });
		expect(toFloorArrivalFrame(700)).toEqual({ kind: "name", opacity: 1 });
		expect(toFloorArrivalFrame(1250)).toEqual({ kind: "name", opacity: 0.5 });
		expect(toFloorArrivalFrame(1400)).toEqual({ kind: "map", progress: 0 });
		expect(toFloorArrivalFrame(1750)).toEqual({ kind: "map", progress: 0.5 });
	});

	it("is over once the whole arrival has played", () => {
		expect(toFloorArrivalFrame(FLOOR_ARRIVAL_MS)).toBeUndefined();
		expect(toFloorArrivalFrame(Number.POSITIVE_INFINITY)).toBeUndefined();
	});

	it("treats a moment before the start as the start", () => {
		expect(toFloorArrivalFrame(-30)).toEqual({ kind: "name", opacity: 0 });
	});
});

describe("FLOOR_DECORATION_GLYPHS", () => {
	it("holds the game's emoji, each once, without the floor square or the newest ones", () => {
		expect(FLOOR_DECORATION_GLYPHS).toContain("🧱");
		expect(FLOOR_DECORATION_GLYPHS).toContain("🔽");
		expect(FLOOR_DECORATION_GLYPHS).toContain("🐉");
		expect(FLOOR_DECORATION_GLYPHS).not.toContain("🟫");
		/* Unicode 13+: VS Code's terminal counts these one column wide */
		expect(FLOOR_DECORATION_GLYPHS).not.toContain("🪄");
		expect(FLOOR_DECORATION_GLYPHS).not.toContain("🪽");
		expect(new Set(FLOOR_DECORATION_GLYPHS).size).toBe(
			FLOOR_DECORATION_GLYPHS.length,
		);
		for (const glyph of FLOOR_DECORATION_GLYPHS) {
			expect([...glyph]).toHaveLength(1);
		}
	});
});

describe("pickFloorDecoration", () => {
	it("gives the same emoji for the same run and floor", () => {
		expect(pickFloorDecoration(42, 3)).toBe(pickFloorDecoration(42, 3));
	});

	it("varies from floor to floor, out of the game's emoji", () => {
		const picked = Array.from({ length: 26 }, (_, index) =>
			pickFloorDecoration(1_764_729_600_000, index + 1),
		);
		expect(new Set(picked).size).toBeGreaterThan(10);
		for (const glyph of picked) {
			expect(FLOOR_DECORATION_GLYPHS).toContain(glyph);
		}
	});
});
