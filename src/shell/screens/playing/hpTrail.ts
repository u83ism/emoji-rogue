import { useState } from "react";
import { useAnimationClock } from "../useAnimationClock.ts";

// The HP bar's trail: when HP drops, the cells just lost stay red for a
// moment, then shrink away — so a hit shows how much it took (2026-12-07,
// 本人 kept this from the AI's UI ideas). It lives in the shell: the HP it
// starts from is the last HP drawn, and nothing enters GameState.

/** How long the lost cells stay whole before they start to shrink. */
const HP_TRAIL_HOLD_MS = 400;

/** How long the lost cells take to shrink away. */
const HP_TRAIL_SHRINK_MS = 300;

export interface HpTrail {
	/** The HP drawn last. */
	readonly hp: number;
	/** The HP the trail reaches back to — `hp` itself when there is none. */
	readonly fromHp: number;
	/** Counts the drops, so each one restarts the trail's clock. */
	readonly drops: number;
}

/** The trail after HP becomes `hp`: a drop starts one from the HP before it, a rise clears it. */
export const toNextHpTrail = (trail: HpTrail, hp: number): HpTrail => {
	if (hp === trail.hp) {
		return trail;
	}
	return hp < trail.hp
		? { hp, fromHp: trail.hp, drops: trail.drops + 1 }
		: { hp, fromHp: hp, drops: trail.drops };
};

/** Trail cells `elapsedMs` after a drop from `fromFill` cells to `toFill`: all of them, then fewer, then none. */
export const calculateHpTrailCells = (
	fromFill: number,
	toFill: number,
	elapsedMs: number,
): number => {
	const lost = Math.max(0, fromFill - toFill);
	if (elapsedMs < HP_TRAIL_HOLD_MS) {
		return lost;
	}
	const left = 1 - (elapsedMs - HP_TRAIL_HOLD_MS) / HP_TRAIL_SHRINK_MS;
	return left <= 0 ? 0 : Math.ceil(lost * left);
};

/**
 * How many trail cells to draw right now after the filled ones — none once
 * it has shrunk away. `toFill` turns an HP into filled cells, as the gauge does.
 */
export const useHpTrailCells = (
	hp: number,
	toFill: (hp: number) => number,
): number => {
	const [trail, setTrail] = useState<HpTrail>(() => ({
		hp,
		fromHp: hp,
		drops: 0,
	}));
	const current = toNextHpTrail(trail, hp);
	if (current !== trail) {
		setTrail(current);
	}
	const isTrailing = current.fromHp > current.hp;
	const { elapsedMs } = useAnimationClock(
		isTrailing ? `hp-drop-${current.drops}` : undefined,
		HP_TRAIL_HOLD_MS + HP_TRAIL_SHRINK_MS,
	);
	return isTrailing
		? calculateHpTrailCells(toFill(current.fromHp), toFill(hp), elapsedMs)
		: 0;
};
