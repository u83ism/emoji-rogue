import type { Replay } from "../../../game/format/replay.ts";
import { buildDungeonGameState } from "../../../game/initialState.ts";
import { toDirection } from "../../../game/keymap.ts";
import { deriveNextTurnState } from "../../../game/nextTurnState.ts";
import type { GameState } from "../../../game/state.ts";
import type { ScreenKey } from "../screenTypes.ts";

// Watching the last replay (タイトルの「リプレイ」): the recorded actions fed
// back through the reducer one at a time. Pure: useReplayPlayback.ts owns
// the clock and the keys. Only the actions are recorded, so what never
// reached the reducer — the inventory overlay being open, the manual —
// does not show; using, dropping or throwing an item does.

/** Milliseconds between two actions at each speed, slowest first. */
export const PLAYBACK_INTERVALS = [500, 200, 100, 50, 25] as const;
const DEFAULT_SPEED = 2;

export interface ReplayPlayback {
	readonly replay: Replay;
	/** The run after the first `step` recorded actions. */
	readonly state: GameState;
	readonly step: number;
	readonly paused: boolean;
	/** An index into PLAYBACK_INTERVALS. */
	readonly speed: number;
}

/** The replay's dungeon before its first action, playing at the default speed. */
export const buildReplayPlayback = (replay: Replay): ReplayPlayback => ({
	replay,
	state: buildDungeonGameState(replay.width, replay.height, replay.seed),
	step: 0,
	paused: false,
	speed: DEFAULT_SPEED,
});

export const isPlaybackFinished = (playback: ReplayPlayback): boolean =>
	playback.step >= playback.replay.actions.length;

/** One recorded action further (unchanged once every action is played). */
export const deriveNextReplayPlayback = (
	playback: ReplayPlayback,
): ReplayPlayback => {
	const action = playback.replay.actions[playback.step];
	return action === undefined
		? playback
		: {
				...playback,
				state: deriveNextTurnState(playback.state, action),
				step: playback.step + 1,
			};
};

/** Milliseconds until the next action at the playback's speed. */
export const calculatePlaybackInterval = (playback: ReplayPlayback): number =>
	PLAYBACK_INTERVALS[playback.speed] ?? PLAYBACK_INTERVALS[DEFAULT_SPEED];

/**
 * A key while watching: Space pauses and resumes, → / l plays one action
 * while paused, ↑ / k speeds up and ↓ / j slows down. Leaving (Esc) is
 * screen.ts's.
 */
export const deriveReplayPlayback = (
	playback: ReplayPlayback,
	input: string,
	key: ScreenKey,
): ReplayPlayback => {
	if (input === " ") {
		return { ...playback, paused: !playback.paused };
	}
	const direction = toDirection(input, key);
	if (direction === "east") {
		return playback.paused ? deriveNextReplayPlayback(playback) : playback;
	}
	const change = direction === "north" ? 1 : 0;
	const speedChange = direction === "south" ? -1 : change;
	const speed = Math.min(
		Math.max(playback.speed + speedChange, 0),
		PLAYBACK_INTERVALS.length - 1,
	);
	return { ...playback, speed };
};
