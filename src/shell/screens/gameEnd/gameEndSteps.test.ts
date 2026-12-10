import { describe, expect, it } from "vitest";
import {
	listGameEndPages,
	toGameEndStep,
	toRevealPlay,
} from "./gameEndSteps.ts";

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

describe("toRevealPlay", () => {
	it("plays on every page of the ending, each its own", () => {
		const pages = listGameEndPages("won");
		expect(toRevealPlay({ kind: "game-end", page: 0 }, pages)).toEqual({
			key: "game-end:0",
			durationMs: 1500,
		});
		expect(toRevealPlay({ kind: "game-end", page: 1 }, pages)?.key).toBe(
			"game-end:1",
		);
	});

	it("plays on the ranking after a run, not when opened from the title", () => {
		expect(toRevealPlay({ kind: "ranking", afterRun: true }, [])?.key).toBe(
			"ranking",
		);
		expect(toRevealPlay({ kind: "ranking", afterRun: false }, [])).toBe(
			undefined,
		);
		expect(toRevealPlay({ kind: "playing" }, [])).toBe(undefined);
	});
});
