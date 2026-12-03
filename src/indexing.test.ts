import { describe, expect, it } from "vitest";
import { at, toXy } from "./indexing.ts";

describe("at", () => {
	it("returns the element at an index in range", () => {
		expect(at(["a", "b", "c"], 0)).toBe("a");
		expect(at(["a", "b", "c"], 2)).toBe("c");
	});

	it("throws for an index past either end", () => {
		expect(() => at(["a"], 1)).toThrow("index 1 out of range (length 1)");
		expect(() => at(["a"], -1)).toThrow("out of range");
	});
});

describe("toXy", () => {
	it("narrows a two-element pair to [dx, dy]", () => {
		expect(toXy([1, -1])).toEqual([1, -1]);
	});

	it("throws for a missing or short pair", () => {
		expect(() => toXy(undefined)).toThrow("two-element direction vector");
		expect(() => toXy([1])).toThrow("two-element direction vector");
	});
});
