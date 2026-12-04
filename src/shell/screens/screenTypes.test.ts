import { describe, expect, it } from "vitest";
import { clampIndex } from "./screenTypes.ts";

describe("clampIndex", () => {
	it("keeps an index inside 0 … count-1", () => {
		expect(clampIndex(2, 5)).toBe(2);
		expect(clampIndex(-1, 5)).toBe(0);
		expect(clampIndex(9, 5)).toBe(4);
	});

	it("gives 0 for an empty list", () => {
		expect(clampIndex(3, 0)).toBe(0);
	});
});
