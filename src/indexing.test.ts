import { describe, expect, it } from "vitest";
import { at } from "./indexing.ts";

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
