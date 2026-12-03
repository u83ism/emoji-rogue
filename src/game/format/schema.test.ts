import { describe, expect, it } from "vitest";
import {
	arrayOf,
	gridOf,
	guarded,
	integer,
	literal,
	objectOf,
	optional,
	orUndefined,
	refine,
} from "./schema.ts";

const isText = (value: unknown): value is string => typeof value === "string";

describe("leaf checks", () => {
	it("guarded passes what the guard accepts, as is", () => {
		expect(guarded(isText)("ok")).toEqual({ ok: true, value: "ok" });
		expect(guarded(isText)(1).ok).toBe(false);
	});

	it("integer checks integer-ness and the optional bounds", () => {
		expect(integer()(-5).ok).toBe(true);
		expect(integer()(1.5).ok).toBe(false);
		expect(integer({ min: 0, max: 3 })(3).ok).toBe(true);
		expect(integer({ min: 0, max: 3 })(4).ok).toBe(false);
		expect(integer({ min: 0 })(-1).ok).toBe(false);
	});

	it("refine adds a condition on top of a check", () => {
		const even = refine(integer(), (value) => value % 2 === 0);
		expect(even(4).ok).toBe(true);
		expect(even(3).ok).toBe(false);
		expect(even("4").ok).toBe(false);
	});

	it("literal accepts exactly one string", () => {
		expect(literal("save")("save").ok).toBe(true);
		expect(literal("save")("Save").ok).toBe(false);
	});

	it("orUndefined lets undefined through", () => {
		expect(orUndefined(guarded(isText))(undefined)).toEqual({
			ok: true,
			value: undefined,
		});
		expect(orUndefined(guarded(isText))(3).ok).toBe(false);
	});
});

describe("arrayOf", () => {
	it("checks every element and rebuilds the array", () => {
		expect(arrayOf(integer())([1, 2])).toEqual({ ok: true, value: [1, 2] });
		expect(arrayOf(integer())([1, "2"]).ok).toBe(false);
		expect(arrayOf(integer())("12").ok).toBe(false);
	});
});

describe("gridOf", () => {
	it("accepts columns of cells passing the guard, of any size", () => {
		const isBit = (cell: unknown): cell is number => cell === 0 || cell === 1;
		expect(gridOf(isBit)([[0, 1], [1]]).ok).toBe(true);
		expect(gridOf(isBit)([[0, 2]]).ok).toBe(false);
		expect(gridOf(isBit)([0, 1]).ok).toBe(false);
	});
});

describe("objectOf", () => {
	interface Sample {
		readonly name: string;
		readonly level: number;
		readonly note?: string;
	}
	const checkSample = objectOf<Sample>({
		name: guarded(isText),
		level: integer({ min: 1 }),
		note: optional(guarded(isText)),
	});

	it("rebuilds the object from known fields, dropping extras", () => {
		expect(checkSample({ name: "a", level: 2, extra: true })).toEqual({
			ok: true,
			value: { name: "a", level: 2 },
		});
	});

	it("keeps an optional field when present and leaves it absent otherwise", () => {
		const present = checkSample({ name: "a", level: 1, note: "n" });
		expect(present.ok && present.value.note).toBe("n");
		const absent = checkSample({ name: "a", level: 1 });
		expect(absent.ok && "note" in absent.value).toBe(false);
	});

	it("names the first field that fails, in declaration order", () => {
		expect(checkSample({ name: 1, level: 0 })).toEqual({
			ok: false,
			error: "name",
		});
		expect(checkSample({ name: "a", level: 0 })).toEqual({
			ok: false,
			error: "level",
		});
	});

	it("fails without a field name for a non-record", () => {
		expect(checkSample([])).toEqual({ ok: false, error: "" });
	});
});
