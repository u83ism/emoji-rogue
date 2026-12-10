import { useRef, useState } from "react";
import type { Command } from "../game/keymap.ts";
import { deriveDashSession } from "./dash.ts";
import {
	deriveGatedSession,
	type GatedSession,
	HELD_KEY_INTERVAL_MS,
} from "./restInterruption.ts";
import type { Session } from "./session.ts";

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
};

const toGated = (session: Session | undefined): GatedSession | undefined =>
	session && { session, restInterrupted: false };

/**
 * The run on screen, with the held-rest stop folded into the same state so
 * keys piled up behind a slow frame each see the turn before them. The
 * clock is a parameter so the tests can step it.
 */
export const useGameSession = (
	initial: () => Session | undefined,
	readClock: () => number = Date.now,
): GameSessionHold => {
	const [gated, setGated] = useState(() => toGated(initial()));
	const lastKeyAt = useRef(Number.NEGATIVE_INFINITY);
	const setSession = (update: SessionUpdate): void =>
		setGated((current) =>
			toGated(typeof update === "function" ? update(current?.session) : update),
		);
	const readIsHeldKey = (): boolean => {
		const now = readClock();
		const isHeldKey = now - lastKeyAt.current < HELD_KEY_INTERVAL_MS;
		lastKeyAt.current = now;
		return isHeldKey;
	};
	const performPlayerAction = (command: Command): void => {
		const isHeldKey = readIsHeldKey();
		if (command.type === "dash") {
			if (!isHeldKey) {
				const { direction } = command.payload;
				setGated(
					(current) =>
						current && toGated(deriveDashSession(current.session, direction)),
				);
			}
			return;
		}
		setGated(
			(current) => current && deriveGatedSession(current, command, isHeldKey),
		);
	};
	return {
		session: gated?.session,
		restInterrupted: gated?.restInterrupted ?? false,
		setSession,
		performPlayerAction,
	};
};
