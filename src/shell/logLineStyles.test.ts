import { describe, expect, it } from "vitest";
import { toLogLineStyle } from "./logLineStyles.ts";

describe("toLogLineStyle", () => {
	it("keeps death and victory bold, in red and green", () => {
		expect(
			toLogLineStyle({ type: "player-died", payload: { by: "orc" } }),
		).toEqual({ color: "red", bold: true });
		expect(toLogLineStyle({ type: "game-won", payload: {} })).toEqual({
			color: "green",
			bold: true,
		});
	});

	it("tells a hit taken from a hit landed at a glance", () => {
		const taken = toLogLineStyle({
			type: "player-hit",
			payload: { by: "centaur", damage: 5 },
		});
		const landed = toLogLineStyle({
			type: "enemy-hit",
			payload: { target: "centaur", damage: 3 },
		});
		expect(taken.color).toBeDefined();
		expect(landed.color).toBeDefined();
		expect(taken.color).not.toBe(landed.color);
	});

	it("colors finds and boons, and leaves plain events uncolored", () => {
		expect(
			toLogLineStyle({ type: "gold-collected", payload: { amount: 10 } }).color,
		).toBe("cyan");
		expect(
			toLogLineStyle({ type: "player-leveled-up", payload: { level: 2 } })
				.color,
		).toBe("greenBright");
		expect(
			toLogLineStyle({ type: "floor-descended", payload: { floor: 2 } }),
		).toEqual({});
	});
});
