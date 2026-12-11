import { describe, expect, it } from "vitest";
import {
	drawIsWithinPercent,
	rollIsWithinPercent,
	stepUniform,
	toRng,
	toRngState,
} from "./rng.ts";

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

describe("toRng", () => {
	it("draws the same integers as stepUniform does from the same seed", () => {
		const rng = toRng(toRngState(7));
		const expected = drawValues(7, 50).map(
			(value) => Math.floor(value * 6) + 1,
		);
		expect(Array.from({ length: 50 }, () => rng.drawInt(1, 6))).toEqual(
			expected,
		);
	});

	it("keeps every integer in range, whichever bound comes first", () => {
		const rng = toRng(toRngState(999));
		for (let index = 0; index < 500; index++) {
			const value = rng.drawInt(10, 5);
			expect(value).toBeGreaterThanOrEqual(5);
			expect(value).toBeLessThanOrEqual(10);
		}
		expect(toRng(toRngState(123456)).drawInt(5, 10)).toBe(
			toRng(toRngState(123456)).drawInt(10, 5),
		);
	});

	it("goes on from a state it is handed, as its own stream did", () => {
		const rng = toRng(toRngState(3));
		rng.drawInt(0, 99);
		const saved = rng.toState();
		const next = Array.from({ length: 10 }, () => rng.drawInt(0, 99));
		const resumed = toRng(saved);
		expect(Array.from({ length: 10 }, () => resumed.drawInt(0, 99))).toEqual(
			next,
		);
	});

	it("keeps separate streams apart", () => {
		const first = toRng(toRngState(7));
		const second = toRng(toRngState(7));
		first.drawInt(0, 99);
		expect(second.toState()).toEqual(toRngState(7));
	});
});

describe("rollIsWithinPercent", () => {
	it("is rnd(100) < percent: the same outcome as drawInt(0, 99), on one draw", () => {
		for (let seed = 1; seed <= 50; seed++) {
			for (const percent of [0, 1, 5, 20, 33, 50, 99, 100]) {
				const state = toRngState(seed);
				const roll = rollIsWithinPercent(state, percent);
				expect(roll.isWithin).toBe(toRng(state).drawInt(0, 99) < percent);
				expect(roll.state).toEqual(stepUniform(state).state);
			}
		}
	});

	it("never passes at 0 percent and always passes at 100", () => {
		let state = toRngState(7);
		for (let i = 0; i < 200; i++) {
			expect(rollIsWithinPercent(state, 0).isWithin).toBe(false);
			expect(rollIsWithinPercent(state, 100).isWithin).toBe(true);
			state = stepUniform(state).state;
		}
	});
});

describe("drawIsWithinPercent", () => {
	it("gives the same outcomes as rollIsWithinPercent, drawing once each", () => {
		const stream = toRng(toRngState(3));
		let state = toRngState(3);
		for (let i = 0; i < 100; i++) {
			const roll = rollIsWithinPercent(state, 30);
			expect(drawIsWithinPercent(stream, 30)).toBe(roll.isWithin);
			state = roll.state;
		}
		expect(stream.toState()).toEqual(state);
	});
});
