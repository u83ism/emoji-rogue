import { type RngState, rollIsWithinPercent, toRng } from "../../rng.ts";

export interface DamageRoll {
	readonly damage: number;
	readonly rng: RngState;
}

/** Original Rogue's dice notation: `count`x`sides` (a "2x4" mace is { count: 2, sides: 4 }). */
export interface DamageDice {
	readonly count: number;
	readonly sides: number;
}

export interface HitRoll {
	readonly hit: boolean;
	readonly rng: RngState;
}

/** A d100-style to-hit check: hits when the roll falls under `hitChancePercent`. */
export const rollToHit = (rng: RngState, hitChancePercent: number): HitRoll => {
	const roll = rollIsWithinPercent(rng, hitChancePercent);
	return { hit: roll.isWithin, rng: roll.state };
};

/**
 * A discrete `dice.count`d`dice.sides` + `bonus` roll (original Rogue's
 * dice notation), floored at `minimum`. Each die consumes one uniform draw,
 * so the total rng consumption is exactly `dice.count` calls regardless of
 * the rolled values. A 0-count die rolls nothing and consumes nothing.
 */
export const rollDamageDice = (
	rng: RngState,
	dice: DamageDice,
	bonus: number,
	minimum: number,
): DamageRoll => {
	const source = toRng(rng);
	let total = bonus;
	for (let dieIndex = 0; dieIndex < dice.count; dieIndex++) {
		total += source.drawInt(1, dice.sides);
	}
	return { damage: Math.max(minimum, total), rng: source.toState() };
};
