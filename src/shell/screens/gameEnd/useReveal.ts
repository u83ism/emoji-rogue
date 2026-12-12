import { useAnimationClock } from "../useAnimationClock.ts";
import type { RevealPlay } from "./gameEndSteps.ts";

// How far the reveal is through (reveal.ts draws it), on the clock it
// shares with the floor arrival (useAnimationClock.ts).

export interface RevealProgress {
	/** How far the reveal is through, 0-1 — 1 when none plays or it is over. */
	readonly progress: number;
	/** Ends the reveal at once (a key pressed during it). */
	readonly skip: () => void;
}

/** Plays `play` from the start whenever it names another page; with none, everything shows. */
export const useReveal = (play: RevealPlay | undefined): RevealProgress => {
	const { elapsedMs, skip } = useAnimationClock(
		play?.key,
		play?.durationMs ?? 0,
	);
	const progress =
		play === undefined
			? 1
			: Math.min(1, Math.max(0, elapsedMs / play.durationMs));
	return { progress, skip };
};
