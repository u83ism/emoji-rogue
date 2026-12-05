import type { SavedRun } from "../game/format/saveFormat.ts";
import {
	buildDungeonGameState,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../game/initialState.ts";
import { deriveNextTurnState } from "../game/nextTurnState.ts";
import type { Action } from "../game/state.ts";

/**
 * A run in progress, plus its replay so far. The same shape a save file
 * holds, so つづきから picks the recording up where the save left it; the
 * replay is undefined only for a run resumed from a save that carried none
 * (see SavedRun).
 */
export type Session = SavedRun;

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

/**
 * Whether an action goes into the replay. The suspend save does not: it
 * only marks the run "suspended" for the shell to write the save, and
 * つづきから puts it back to "playing", so leaving it out lets a resumed
 * run's replay play straight through as one run.
 */
const isRecordedAction = (action: Action): boolean => action.type !== "save";

/** Advances the reducer and, if this session is recording one, appends to the replay. */
export const deriveNextSession = (
	session: Session,
	action: Action,
): Session => ({
	...session,
	state: deriveNextTurnState(session.state, action),
	replay:
		session.replay === undefined || !isRecordedAction(action)
			? session.replay
			: { ...session.replay, actions: [...session.replay.actions, action] },
});
