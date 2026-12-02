import { err, ok, type Result } from "../../result.js";
import { isRecord } from "./primitives.js";

// A few combinators the save validator is written in: each check takes an
// untrusted value and gives back the value rebuilt from known fields only,
// or fails. An object names the first field that failed — whatever failed
// inside that field fails as the field (the save validator reports
// top-level field names). Written once here instead of three times per field
// (read, check, rebuild) as validateGameState used to be (docs/review-2026-12-02.md, ⑤).

export type Check<T> = (value: unknown) => Result<T, string>;

/** A check from a type guard: the value passes through as it is. */
export const guarded =
	<T>(guard: (value: unknown) => value is T): Check<T> =>
	(value) =>
		guard(value) ? ok(value) : err("");

/** An integer within `min`..`max` (each bound optional). */
export const integer =
	(
		range: { readonly min?: number; readonly max?: number } = {},
	): Check<number> =>
	(value) =>
		typeof value === "number" &&
		Number.isInteger(value) &&
		value >= (range.min ?? Number.NEGATIVE_INFINITY) &&
		value <= (range.max ?? Number.POSITIVE_INFINITY)
			? ok(value)
			: err("");

/** A check passing only what `check` passes and `holds` accepts too. */
export const refine =
	<T>(check: Check<T>, holds: (value: T) => boolean): Check<T> =>
	(value) => {
		const result = check(value);
		return result.ok && !holds(result.value) ? err("") : result;
	};

/** Undefined, or passing `check` — a field that is always there but may hold undefined. */
export const orUndefined =
	<T>(check: Check<T>): Check<T | undefined> =>
	(value) =>
		value === undefined ? ok(undefined) : check(value);

const OPTIONAL_FIELD = Symbol("optional field");

/** Absent, or passing `check` — an optional field (`key?:`), left out of the rebuilt object when absent. */
export const optional = <T>(check: Check<T>): Check<T | undefined> =>
	Object.assign(orUndefined(check), { [OPTIONAL_FIELD]: true });

export const arrayOf =
	<T>(check: Check<T>): Check<readonly T[]> =>
	(value) => {
		if (!Array.isArray(value)) {
			return err("");
		}
		const rebuilt: T[] = [];
		for (const element of value) {
			const result = check(element);
			if (!result.ok) {
				return err("");
			}
			rebuilt.push(result.value);
		}
		return ok(rebuilt);
	};

type Fields<T> = { readonly [Key in keyof T]-?: Check<T[Key]> };

/**
 * An object with exactly `fields`, checked in order: unknown extra fields are
 * dropped, and an absent optional() field stays absent (exactOptionalPropertyTypes).
 * Typed by the object it builds,
 * so adding a field to that type without a check here is a compile error.
 */
export const objectOf =
	<T>(fields: Fields<T>): Check<T> =>
	(value) => {
		if (!isRecord(value)) {
			return err("");
		}
		const rebuilt: Record<string, unknown> = {};
		for (const [key, check] of Object.entries<Check<unknown>>(fields)) {
			const result = check(value[key]);
			if (!result.ok) {
				return err(key);
			}
			if (result.value !== undefined || !(OPTIONAL_FIELD in check)) {
				rebuilt[key] = result.value;
			}
		}
		/* Fields<T> holds one check per key of T, each producing that key's type,
		 * and every one passed above — so this is a T. The one cast in the
		 * validator, here instead of three hand-written lines per field. */
		return ok(rebuilt as T);
	};

/** Exactly the string `expected`. */
export const literal = <Expected extends string>(
	expected: Expected,
): Check<Expected> => guarded((value): value is Expected => value === expected);

/** Columns of cells, each passing `isCell` — the width and height are checked against the state's own later. */
export const gridOf = <Cell>(
	isCell: (cell: unknown) => cell is Cell,
): Check<readonly (readonly Cell[])[]> =>
	guarded(
		(value): value is readonly (readonly Cell[])[] =>
			Array.isArray(value) &&
			value.every((column) => Array.isArray(column) && column.every(isCell)),
	);
