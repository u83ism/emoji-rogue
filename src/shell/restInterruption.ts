import type { Action, GameState } from "../game/state.ts";
import { canSeeEnemy } from "../game/vision.ts";
import { deriveNextSession, type Session } from "./session.ts";

// Holding space (or `s`) down rests (or searches) at the keyboard's repeat
// rate, some thirty turns a second: an enemy walking in was on the player
// before they could let go. So a held rest only goes on while no enemy is
// in sight: once one is — or a turn costs hit points, as original Rogue's
// attack() clears a repeat count — the held key's repeats are dropped, and
// each rest takes a fresh press. Input handling only: every turn played is
// the same `.` or `s`.

/**
 * Keypresses closer together than this are one key held down: the
 * keyboard repeats about every 33 ms, and keys piled up behind a slow
 * frame arrive all at once. A fresh press, after letting go, comes slower.
 */
export const HELD_KEY_INTERVAL_MS = 100;

/** The run, and whether a held rest is being stopped (the shell shows why). */
export type GatedSession = {
	readonly session: Session;
	readonly restInterrupted: boolean;
};

const isRestAction = (action: Action): boolean =>
	action.type === "wait" || action.type === "search";

/**
 * Whether the player sees an enemy: anywhere in the lit room they are in,
 * or next to them in a corridor or dark room.
 */
const isEnemyInSight = (state: GameState): boolean =>
	state.enemies.some((enemy) => canSeeEnemy(state, enemy));

/**
 * Whether a rest from `before` to `after` should stop a held key: an enemy
 * is in sight once it is done, or the player lost hit points.
 */
export const isRestInterrupted = (
	before: GameState,
	after: GameState,
): boolean => isEnemyInSight(after) || after.playerHp < before.playerHp;

/**
 * The run after `action`: a rest or search from a held key is dropped while
 * a rest was stopped or an enemy is in sight; anything else plays, and a
 * rest that gets stopped marks the run for the held key's next repeats.
 */
export const deriveGatedSession = (
	gated: GatedSession,
	action: Action,
	isHeldKey: boolean,
): GatedSession => {
	if (
		isRestAction(action) &&
		isHeldKey &&
		(gated.restInterrupted || isEnemyInSight(gated.session.state))
	) {
		return gated.restInterrupted ? gated : { ...gated, restInterrupted: true };
	}
	const session = deriveNextSession(gated.session, action);
	return {
		session,
		restInterrupted:
			isRestAction(action) &&
			isRestInterrupted(gated.session.state, session.state),
	};
};
