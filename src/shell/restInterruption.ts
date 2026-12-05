import type { Action, GameState } from "../game/state.ts";
import { canSeeEnemy } from "../game/vision.ts";
import { deriveNextSession, type Session } from "./session.ts";

// Holding space (or `s`) down rests (or searches) at the keyboard's repeat
// rate, some thirty turns a second: an enemy walking in was on the player
// before they could let go. So a rest that brings an enemy into view — or
// costs hit points, as original Rogue's attack() clears a repeat count —
// stops the held key: its repeats are dropped until the key is pressed
// afresh. Input handling only: every turn played is the same `.` or `s`.

/**
 * Keypresses closer together than this are one key held down: the
 * keyboard repeats about every 33 ms, and keys piled up behind a slow
 * frame arrive all at once. A fresh press, after letting go, comes slower.
 */
export const HELD_KEY_INTERVAL_MS = 100;

/** The run, and whether its last rest was stopped and the held key is being ignored. */
export type GatedSession = {
	readonly session: Session;
	readonly restInterrupted: boolean;
};

const isRestAction = (action: Action): boolean =>
	action.type === "wait" || action.type === "search";

const countSeenEnemies = (state: GameState): number =>
	state.enemies.filter((enemy) => canSeeEnemy(state, enemy)).length;

/**
 * Whether a turn from `before` to `after` should stop a held rest: an enemy
 * came into view (into the lit room the player is in, or next to them in a
 * corridor or dark room), or the player lost hit points.
 */
export const isRestInterrupted = (
	before: GameState,
	after: GameState,
): boolean =>
	countSeenEnemies(after) > countSeenEnemies(before) ||
	after.playerHp < before.playerHp;

/**
 * The run after `action`: a rest or search from a held key is dropped while
 * the last rest was stopped; anything else plays, and a rest that gets
 * stopped marks the run for the held key's next repeats.
 */
export const deriveGatedSession = (
	gated: GatedSession,
	action: Action,
	isHeldKey: boolean,
): GatedSession => {
	if (isRestAction(action) && isHeldKey && gated.restInterrupted) {
		return gated;
	}
	const session = deriveNextSession(gated.session, action);
	return {
		session,
		restInterrupted:
			isRestAction(action) &&
			isRestInterrupted(gated.session.state, session.state),
	};
};
