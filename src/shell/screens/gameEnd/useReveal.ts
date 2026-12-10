import { useEffect, useState } from "react";
import type { RevealPlay } from "./gameEndSteps.ts";

// The reveal's clock (reveal.ts draws it). Like the floor arrival's, it
// lives in the shell: which page is on screen is compared with the last
// one, and nothing enters GameState.

/** The clock's tick while the reveal plays. */
const TICK_MS = 30;

interface RevealClock {
	readonly key: string | undefined;
	readonly startedAt: number;
}

export interface RevealProgress {
	/** How far the reveal is through, 0-1 — 1 when none plays or it is over. */
	readonly progress: number;
	/** Ends the reveal at once (a key pressed during it). */
	readonly skip: () => void;
}

/** Plays `play` from the start whenever it names another page; with none, everything shows. */
export const useReveal = (play: RevealPlay | undefined): RevealProgress => {
	const key = play?.key;
	const [clock, setClock] = useState<RevealClock>(() => ({
		key,
		startedAt: Date.now(),
	}));
	const [now, setNow] = useState(() => Date.now());
	const current: RevealClock =
		clock.key === key ? clock : { key, startedAt: Date.now() };
	if (current !== clock) {
		setClock(current);
	}
	const progress =
		play === undefined
			? 1
			: Math.min(1, Math.max(0, (now - current.startedAt) / play.durationMs));
	const isOver = progress >= 1;
	useEffect(() => {
		if (isOver) {
			return;
		}
		const timer = setInterval(() => setNow(Date.now()), TICK_MS);
		return () => clearInterval(timer);
	}, [isOver]);
	return {
		progress,
		skip: () => setClock({ key, startedAt: Number.NEGATIVE_INFINITY }),
	};
};
