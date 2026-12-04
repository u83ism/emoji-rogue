import { describe, expect, it } from "vitest";
import { createRng, stepUniform, toRngState } from "./rng.ts";

const drawValues = (seed: number, count: number): number[] => {
	let state = toRngState(seed);
	return Array.from({ length: count }, () => {
		const step = stepUniform(state);
		state = step.state;
		return step.value;
	});
};

describe("toRngState", () => {
	it("starts every seed from the same state, a carry of 1", () => {
		expect(toRngState(12345)).toEqual(toRngState(12345));
		expect(toRngState(12345).c).toBe(1);
	});

	it("turns a seed below 1 over instead of failing", () => {
		for (const seed of [0, 0.5, -3]) {
			const [value] = drawValues(seed, 1);
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		}
	});
});

describe("stepUniform", () => {
	it("is Alea's stream: the first draws of seed 12345", () => {
		/* recorded from the rot.js-derived implementation this one replaced (2026-12-05) */
		expect(drawValues(12345, 1)).toEqual([0.01198604702949524]);
	});

	it("does not mutate its input state, and gives the same step for the same state", () => {
		const state = toRngState(12345);
		const before = { ...state };
		expect(stepUniform(state)).toEqual(stepUniform(state));
		expect(state).toEqual(before);
	});

	it("draws values in [0, 1)", () => {
		for (const value of drawValues(42, 1000)) {
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		}
	});
});

describe("createRng", () => {
	it("draws the same integers as stepUniform does from the same seed", () => {
		const rng = createRng(7);
		const expected = drawValues(7, 50).map(
			(value) => Math.floor(value * 6) + 1,
		);
		expect(Array.from({ length: 50 }, () => rng.getUniformInt(1, 6))).toEqual(
			expected,
		);
	});

	it("keeps every integer in range, whichever bound comes first", () => {
		const rng = createRng(999);
		for (let index = 0; index < 500; index++) {
			const value = rng.getUniformInt(10, 5);
			expect(value).toBeGreaterThanOrEqual(5);
			expect(value).toBeLessThanOrEqual(10);
		}
		expect(createRng(123456).getUniformInt(5, 10)).toBe(
			createRng(123456).getUniformInt(10, 5),
		);
	});

	it("goes on from a state it is handed, as its own stream did", () => {
		const rng = createRng(3);
		rng.getUniformInt(0, 99);
		const saved = rng.getState();
		const next = Array.from({ length: 10 }, () => rng.getUniformInt(0, 99));
		const resumed = createRng(1).setState(saved);
		expect(
			Array.from({ length: 10 }, () => resumed.getUniformInt(0, 99)),
		).toEqual(next);
	});

	it("keeps separate streams apart", () => {
		const first = createRng(7);
		const second = createRng(7);
		first.getUniformInt(0, 99);
		expect(second.getState()).toEqual(toRngState(7));
	});
});
