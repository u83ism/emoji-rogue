import type { Replay } from "../game/format/replay.ts";
import {
	buildDungeonGameState,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../game/initialState.ts";
import { deriveNextTurnState } from "../game/nextTurnState.ts";
import type { Action, GameState } from "../game/state.ts";

/** A run in progress, plus the bookkeeping main.tsx needs but GameState doesn't. */
export interface Session {
	readonly state: GameState;
	/**
	 * Undefined when this session resumed from a save: a resumed run has no
	 * true initial state to replay from, so it is deliberately left
	 * unrecorded (docs/tasks/game-history.md milestone 18).
	 */
	readonly replay: Replay | undefined;
}

/**
 * A fresh dungeon for `playerName` — はじめから, or `--seed=` skipping the
 * title. A missing seed falls back to the wall clock, which is why this is
 * an effect.
 */
export const createNewSession = (
	seed: number | undefined,
	playerName: string,
): Session => {
	const resolvedSeed = seed ?? Date.now();
	return {
		state: {
			...buildDungeonGameState(DUNGEON_WIDTH, DUNGEON_HEIGHT, resolvedSeed),
			playerName,
		},
		replay: {
			width: DUNGEON_WIDTH,
			height: DUNGEON_HEIGHT,
			seed: resolvedSeed,
			actions: [],
		},
	};
};

/** つづきから: the suspend save's state, left unrecorded (see Session.replay). */
export const toResumedSession = (state: GameState): Session => ({
	state,
	replay: undefined,
});

/** Advances the reducer and, if this session is recording one, appends to the replay. */
export const deriveNextSession = (
	session: Session,
	action: Action,
): Session => ({
	...session,
	state: deriveNextTurnState(session.state, action),
	replay:
		session.replay === undefined
			? undefined
			: { ...session.replay, actions: [...session.replay.actions, action] },
});
