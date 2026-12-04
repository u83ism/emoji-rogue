/**
 * The game's random numbers: Johannes Baagøe's Alea generator ((C) 2010,
 * MIT License — license.txt). Seeds, saves and replays all rest on its exact
 * stream, so the arithmetic below must stay draw-for-draw as it is.
 *
 * Two ways to draw: pure (toRngState / stepUniform — a state in, a value and
 * the next state out) and a small mutable stream for loops that draw many
 * times (createRng — getState / setState hand its state back and forth).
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

/** A stream of draws that keeps its own state. */
export interface Rng {
	/** An integer in [lowerBound, upperBound], both included, whichever order they come in. */
	getUniformInt(lowerBound: number, upperBound: number): number;
	getState(): RngState;
	setState(state: RngState): Rng;
}

/**
 * A new stream from `seed` — the current time when left out, which makes it
 * an effect. Each call makes an independent stream; nothing is shared unless
 * the same one is passed around.
 */
export const createRng = (seed: number = Date.now()): Rng => {
	let state = toRngState(seed);
	const rng: Rng = {
		getUniformInt: (lowerBound, upperBound) => {
			const low = Math.min(lowerBound, upperBound);
			const high = Math.max(lowerBound, upperBound);
			const step = stepUniform(state);
			state = step.state;
			return Math.floor(step.value * (high - low + 1)) + low;
		},
		getState: () => state,
		setState: (next) => {
			state = next;
			return rng;
		},
	};
	return rng;
};
