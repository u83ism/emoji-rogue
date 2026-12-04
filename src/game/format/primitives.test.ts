import { describe, expect, it } from "vitest";
import {
	isBooleanValue,
	isDeathCause,
	isEnemyKind,
	isEnemyName,
	isFiniteNumber,
	isInteger,
	isItemKind,
	isNonNegativeInteger,
	isOneOf,
	isPositiveInteger,
	isRecord,
	isTrapKind,
} from "./primitives.ts";

describe("isRecord", () => {
	it("accepts plain objects only", () => {
		expect(isRecord({})).toBe(true);
		expect(isRecord(null)).toBe(false);
		expect(isRecord([])).toBe(false);
		expect(isRecord("text")).toBe(false);
	});
});

describe("number guards", () => {
	it("isInteger accepts negative integers but not fractions or strings", () => {
		expect(isInteger(-3)).toBe(true);
		expect(isInteger(1.5)).toBe(false);
		expect(isInteger("1")).toBe(false);
	});

	it("isPositiveInteger rejects 0, isNonNegativeInteger accepts it", () => {
		expect(isPositiveInteger(0)).toBe(false);
		expect(isPositiveInteger(1)).toBe(true);
		expect(isNonNegativeInteger(0)).toBe(true);
		expect(isNonNegativeInteger(-1)).toBe(false);
	});

	it("isFiniteNumber rejects NaN and infinities", () => {
		expect(isFiniteNumber(0.5)).toBe(true);
		expect(isFiniteNumber(Number.NaN)).toBe(false);
		expect(isFiniteNumber(Number.POSITIVE_INFINITY)).toBe(false);
	});

	it("isBooleanValue accepts booleans only", () => {
		expect(isBooleanValue(false)).toBe(true);
		expect(isBooleanValue(0)).toBe(false);
	});
});

describe("catalog guards", () => {
	it("isOneOf tests membership by identity", () => {
		expect(isOneOf(["a", "b"] as const, "b")).toBe(true);
		expect(isOneOf(["a", "b"] as const, "c")).toBe(false);
	});

	it("kind guards accept catalog members and reject anything else", () => {
		expect(isEnemyKind("bat")).toBe(true);
		expect(isEnemyKind("something")).toBe(false);
		expect(isItemKind("heal-potion")).toBe(true);
		expect(isItemKind("potion")).toBe(false);
		expect(isTrapKind("trapdoor")).toBe(true);
		expect(isTrapKind("bat")).toBe(false);
	});

	it('isEnemyName also accepts the unseen "something"', () => {
		expect(isEnemyName("something")).toBe(true);
		expect(isEnemyName("bat")).toBe(true);
		expect(isEnemyName("nobody")).toBe(false);
	});

	it("isDeathCause accepts enemy kinds and the non-enemy causes", () => {
		expect(isDeathCause("bat")).toBe(true);
		for (const cause of ["hunger", "trap", "hypothermia", "bolt"]) {
			expect(isDeathCause(cause)).toBe(true);
		}
		expect(isDeathCause("poison")).toBe(false);
	});
});
