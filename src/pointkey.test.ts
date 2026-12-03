import { describe, expect, it } from "vitest";
import { decodePointKey, encodePointKey } from "./pointkey.ts";

describe("encodePointKey / decodePointKey", () => {
	it('encodes as "x,y"', () => {
		expect(encodePointKey(3, 12)).toBe("3,12");
	});

	it("round-trips, including negative coordinates", () => {
		for (const [x, y] of [
			[0, 0],
			[79, 23],
			[-2, 5],
		] as const) {
			expect(decodePointKey(encodePointKey(x, y))).toEqual([x, y]);
		}
	});

	it("throws for a key without a separator or with non-numbers", () => {
		expect(() => decodePointKey("12")).toThrow("malformed point key: 12");
		expect(() => decodePointKey("a,1")).toThrow("malformed point key");
	});
});
