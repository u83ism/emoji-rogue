import { useEffect, useState } from "react";

// The clock of a one-off animation on screen: the arrival on a floor
// (playing/floorArrivalView.tsx) and the reveal of a finished run's pages
// (gameEnd/useReveal.ts). It lives in the shell: which animation is on
// screen is compared with the last one while rendering, and nothing enters
// GameState.

/** The clock's tick while an animation plays. */
const TICK_MS = 30;

interface ClockStart {
	readonly key: string | undefined;
	readonly startedAt: number;
}

export interface AnimationClock {
	/** Time since the animation started — infinite once skipped. */
	readonly elapsedMs: number;
	/** Ends the animation at once (a key pressed during it). */
	readonly skip: () => void;
}

/**
 * Starts over whenever `key` names another animation, and ticks until
 * `durationMs` has passed. With no key, nothing plays and it stays still.
 */
export const useAnimationClock = (
	key: string | undefined,
	durationMs: number,
): AnimationClock => {
	const [start, setStart] = useState<ClockStart>(() => ({
		key,
		startedAt: Date.now(),
	}));
	const [now, setNow] = useState(() => Date.now());
	const current: ClockStart =
		start.key === key ? start : { key, startedAt: Date.now() };
	if (current !== start) {
		setStart(current);
	}
	const elapsedMs = now - current.startedAt;
	const isOver = key === undefined || elapsedMs >= durationMs;
	useEffect(() => {
		if (isOver) {
			return;
		}
		const timer = setInterval(() => setNow(Date.now()), TICK_MS);
		return () => clearInterval(timer);
	}, [isOver]);
	return {
		elapsedMs,
		skip: () => setStart({ key, startedAt: Number.NEGATIVE_INFINITY }),
	};
};
