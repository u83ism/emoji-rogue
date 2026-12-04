import { describe, expect, it } from "vitest";
import { listGameEndPages, toGameEndStep } from "./gameEndSteps.ts";

describe("listGameEndPages", () => {
	it("gives a death its tombstone, a quit its notice and a win two pages", () => {
		expect(listGameEndPages("killed")).toEqual(["tombstone"]);
		expect(listGameEndPages("killed-with-amulet")).toEqual(["tombstone"]);
		expect(listGameEndPages("quit")).toEqual(["quit"]);
		expect(listGameEndPages("won")).toEqual(["victory", "sales"]);
		expect(listGameEndPages(undefined)).toEqual([]);
	});
});

describe("toGameEndStep", () => {
	it("turns the page, and after the last goes to the ranking", () => {
		expect(toGameEndStep(0, 2)).toEqual({
			screen: { kind: "game-end", page: 1 },
		});
		expect(toGameEndStep(1, 2)).toEqual({
			screen: { kind: "ranking", afterRun: true },
		});
	});
});
