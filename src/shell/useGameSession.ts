import { useRef, useState } from "react";
import type { Command } from "../game/keymap.ts";
import { deriveDashSession } from "./dash.ts";
import {
	deriveGatedSession,
	type GatedSession,
	HELD_KEY_INTERVAL_MS,
} from "./restInterruption.ts";
import type { Session } from "./session.ts";
import {
	isStairsArrival,
	type StairsChoice,
	type StairsKeypress,
	toStairsChoice,
	toStairsChoiceStep,
} from "./stairsChoice.ts";

type SessionUpdate =
	| Session
	| undefined
	| ((current: Session | undefined) => Session | undefined);

export type GameSessionHold = {
	readonly session: Session | undefined;
	/** A held rest was stopped (restInterruption.ts) and its repeats are being dropped. */
	readonly restInterrupted: boolean;
	/** Replaces the run outright — starting, resuming, ending one. */
	readonly setSession: (update: SessionUpdate) => void;
	/**
	 * Plays one action from a keypress, timing the press to tell a held key
	 * from a fresh one — or runs (dash.ts), dropping a held key's repeats so
	 * a run stopped for a reason stays stopped until a fresh press.
	 */
	readonly performPlayerAction: (command: Command) => void;
	/** The staircase prompt (stairsChoice.ts), open after walking onto the stairs. */
	readonly stairsChoice: StairsChoice | undefined;
	/** One keypress on the open staircase prompt — the only keys taken while it is open. */
	readonly handleStairsChoiceKey: (keypress: StairsKeypress) => void;
};

/** The run with its held-rest stop, and the staircase prompt if one is open. */
type SessionHold = {
	readonly gated: GatedSession;
	readonly stairsChoice: StairsChoice | undefined;
};

const toHold = (session: Session | undefined): SessionHold | undefined =>
	session && {
		gated: { session, restInterrupted: false },
		stairsChoice: undefined,
	};

/** Whether going from `before` to `after` stopped the run: died, won, suspended or quit. */
const isRunEnd = (
	before: SessionHold | undefined,
	after: SessionHold,
): boolean =>
	before?.gated.session.state.status === "playing" &&
	after.gated.session.state.status !== "playing";

/** `hold` moved on to `gated`: the prompt opens if that walked onto the stairs. */
const withGated = (hold: SessionHold, gated: GatedSession): SessionHold => ({
	gated,
	stairsChoice: isStairsArrival(hold.gated.session.state, gated.session.state)
		? toStairsChoice(gated.session.state)
		: undefined,
});

/**
 * The run on screen, with the held-rest stop folded into the same state.
 * Each key works out the next state from the one the key before it left
 * (`latest`), so keys piled up behind a slow frame each see the turn before
 * them, and the key that stops the run hands it to `onRunEnd` there and
 * then (runEnd.ts). The clock is a parameter so the tests can step it.
 */
export const useGameSession = (
	initial: () => Session | undefined,
	onRunEnd: (run: Session) => void,
	readClock: () => number = Date.now,
): GameSessionHold => {
	const [hold, setHold] = useState(() => toHold(initial()));
	const latest = useRef(hold);
	const lastKeyAt = useRef(Number.NEGATIVE_INFINITY);
	const updateHold = (
		derive: (current: SessionHold | undefined) => SessionHold | undefined,
	): void => {
		const before = latest.current;
		const after = derive(before);
		latest.current = after;
		setHold(after);
		if (after !== undefined && isRunEnd(before, after)) {
			onRunEnd(after.gated.session);
		}
	};
	const setSession = (update: SessionUpdate): void =>
		updateHold((current) =>
			toHold(
				typeof update === "function" ? update(current?.gated.session) : update,
			),
		);
	const readIsHeldKey = (): boolean => {
		const now = readClock();
		const isHeldKey = now - lastKeyAt.current < HELD_KEY_INTERVAL_MS;
		lastKeyAt.current = now;
		return isHeldKey;
	};
	const performPlayerAction = (command: Command): void => {
		const isHeldKey = readIsHeldKey();
		/* keys piled up behind the frame that opened the prompt are dropped, not played past it */
		if (command.type === "dash") {
			if (!isHeldKey) {
				const { direction } = command.payload;
				updateHold((current) =>
					current === undefined || current.stairsChoice !== undefined
						? current
						: withGated(current, {
								session: deriveDashSession(current.gated.session, direction),
								restInterrupted: false,
							}),
				);
			}
			return;
		}
		updateHold((current) =>
			current === undefined || current.stairsChoice !== undefined
				? current
				: withGated(
						current,
						deriveGatedSession(current.gated, command, isHeldKey),
					),
		);
	};
	const handleStairsChoiceKey = (keypress: StairsKeypress): void => {
		/* the repeats of the key held down onto the stairs neither move the cursor nor choose */
		if (readIsHeldKey()) {
			return;
		}
		updateHold((current) => {
			if (current?.stairsChoice === undefined) {
				return current;
			}
			const step = toStairsChoiceStep(current.stairsChoice, keypress);
			return step.action === undefined
				? { ...current, stairsChoice: step.choice }
				: {
						gated: deriveGatedSession(current.gated, step.action, false),
						stairsChoice: undefined,
					};
		});
	};
	return {
		session: hold?.gated.session,
		restInterrupted: hold?.gated.restInterrupted ?? false,
		setSession,
		performPlayerAction,
		stairsChoice: hold?.stairsChoice,
		handleStairsChoiceKey,
	};
};
