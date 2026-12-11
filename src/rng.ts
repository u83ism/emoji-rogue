/**
 * The game's random numbers: Johannes Baagøe's Alea generator ((C) 2010,
 * MIT License — license.txt). Seeds, saves and replays all rest on its exact
 * stream, so the arithmetic below must stay draw-for-draw as it is.
 *
 * Two ways to draw: pure (toRngState / stepUniform — a state in, a value and
 * the next state out) and a small mutable stream for loops that draw many
 * times (toRng — toState hands its state back).
 */

const TWO_TO_MINUS_32 = 2 ** -32;

/**
 * The generator's whole state: three fractions and a carry. The field names
 * are written into saves (GameState.rng), so they stay as they are.
 */
export interface RngState {
	readonly s0: number;
	readonly s1: number;
	readonly s2: number;
	readonly c: number;
}

export interface UniformStep {
	readonly value: number;
	readonly state: RngState;
}

/** A seed below 1 (zero, a fraction, a negative) is turned over first, as Alea seeds a number. */
const normalizeSeed = (seed: number): number => (seed < 1 ? 1 / seed : seed);

/** One step of the linear congruential generator that spreads a seed over the state, as an unsigned 32-bit integer. */
const scrambleSeed = (value: number): number => (value * 69069 + 1) >>> 0;

/** The state a seed starts from. Pure: the same seed always gives the same state. */
export const toRngState = (seed: number): RngState => {
	const normalized = normalizeSeed(seed);
	const second = scrambleSeed(normalized);
	const third = scrambleSeed(second);
	return {
		s0: (normalized >>> 0) * TWO_TO_MINUS_32,
		s1: second * TWO_TO_MINUS_32,
		s2: third * TWO_TO_MINUS_32,
		c: 1,
	};
};

/** One draw: a value in [0, 1) and the state after it. Pure — nothing is mutated. */
export const stepUniform = (state: RngState): UniformStep => {
	const sum = 2091639 * state.s0 + state.c * TWO_TO_MINUS_32;
	const carry = sum | 0;
	const value = sum - carry;
	return {
		value,
		state: { s0: state.s1, s1: state.s2, s2: value, c: carry },
	};
};

/** A stream of draws that keeps its own state, for code that draws many times in a row. */
export interface Rng {
	/** Draws an integer in [lowerBound, upperBound], both included, whichever order they come in. */
	drawInt(lowerBound: number, upperBound: number): number;
	/** The state the stream has reached — to hand on, or to put back into GameState. */
	toState(): RngState;
}

/**
 * A stream that draws on from `state` (a seed's: `toRng(toRngState(seed))`).
 * Each call makes an independent stream; nothing is shared unless the same
 * one is passed around.
 */
export const toRng = (state: RngState): Rng => {
	let current = state;
	return {
		drawInt: (lowerBound, upperBound) => {
			const low = Math.min(lowerBound, upperBound);
			const high = Math.max(lowerBound, upperBound);
			const step = stepUniform(current);
			current = step.state;
			return Math.floor(step.value * (high - low + 1)) + low;
		},
		toState: () => current,
	};
};

/** The outcome of a percent roll and the state after its one draw. */
export interface PercentRoll {
	readonly isWithin: boolean;
	readonly state: RngState;
}

/**
 * Original Rogue's `rnd(100) < percent`: one draw, true on `percent` of the
 * 100 faces. Pure — the same state gives the same outcome.
 */
export const rollIsWithinPercent = (
	state: RngState,
	percent: number,
): PercentRoll => {
	const step = stepUniform(state);
	return { isWithin: step.value * 100 < percent, state: step.state };
};

/** rollIsWithinPercent drawn from a stream: one draw from `rng`. */
export const drawIsWithinPercent = (rng: Rng, percent: number): boolean =>
	rng.drawInt(0, 99) < percent;
