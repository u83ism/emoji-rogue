import { describe, expect, it } from "vitest";
import type { Replay } from "../../../game/format/replay.ts";
import { buildReplayGameState } from "../../../game/format/replay.ts";
import type { ScreenKey } from "../screenTypes.ts";
import {
	buildReplayPlayback,
	calculatePlaybackInterval,
	deriveNextReplayPlayback,
	deriveReplayPlayback,
	isPlaybackFinished,
	PLAYBACK_INTERVALS,
} from "./replayPlayback.ts";

const replay: Replay = {
	width: 80,
	height: 24,
	seed: 42,
	actions: [
		{ type: "move", payload: { direction: "west" } },
		{ type: "search" },
		{ type: "wait" },
	],
};

const buildKey = (overrides: Partial<ScreenKey> = {}): ScreenKey => ({
	upArrow: false,
	downArrow: false,
	leftArrow: false,
	rightArrow: false,
	return: false,
	escape: false,
	backspace: false,
	delete: false,
	...overrides,
});

describe("buildReplayPlayback", () => {
	it("starts on the replay's dungeon before any action, playing", () => {
		const playback = buildReplayPlayback(replay);
		expect(playback.state).toEqual(
			buildReplayGameState({ ...replay, actions: [] }),
		);
		expect(playback.step).toBe(0);
		expect(playback.paused).toBe(false);
	});
});

describe("deriveNextReplayPlayback", () => {
	it("plays the recorded actions one by one to the run's end state", () => {
		let playback = buildReplayPlayback(replay);
		while (!isPlaybackFinished(playback)) {
			playback = deriveNextReplayPlayback(playback);
		}
		expect(playback.step).toBe(3);
		expect(playback.state).toEqual(buildReplayGameState(replay));
	});

	it("stays put once every action is played", () => {
		const finished = { ...buildReplayPlayback(replay), step: 3 };
		expect(deriveNextReplayPlayback(finished)).toBe(finished);
	});
});

describe("deriveReplayPlayback", () => {
	const playback = buildReplayPlayback(replay);

	it("pauses and resumes on Space", () => {
		const paused = deriveReplayPlayback(playback, " ", buildKey());
		expect(paused.paused).toBe(true);
		expect(deriveReplayPlayback(paused, " ", buildKey()).paused).toBe(false);
	});

	it("plays one action on → only while paused", () => {
		const right = buildKey({ rightArrow: true });
		expect(deriveReplayPlayback(playback, "", right).step).toBe(0);
		const paused = { ...playback, paused: true };
		expect(deriveReplayPlayback(paused, "l", buildKey()).step).toBe(1);
	});

	it("takes the number pad's 6, 8 and 2 like →, ↑ and ↓", () => {
		const paused = { ...playback, paused: true };
		expect(deriveReplayPlayback(paused, "6", buildKey()).step).toBe(1);
		expect(deriveReplayPlayback(playback, "8", buildKey()).speed).toBe(
			playback.speed + 1,
		);
		expect(deriveReplayPlayback(playback, "2", buildKey()).speed).toBe(
			playback.speed - 1,
		);
	});

	it("speeds up on ↑ and slows down on ↓, within the speeds there are", () => {
		const faster = deriveReplayPlayback(playback, "k", buildKey());
		expect(calculatePlaybackInterval(faster)).toBeLessThan(
			calculatePlaybackInterval(playback),
		);
		const slowest = { ...playback, speed: 0 };
		expect(
			deriveReplayPlayback(slowest, "", buildKey({ downArrow: true })).speed,
		).toBe(0);
		const fastest = { ...playback, speed: PLAYBACK_INTERVALS.length - 1 };
		expect(
			deriveReplayPlayback(fastest, "", buildKey({ upArrow: true })).speed,
		).toBe(PLAYBACK_INTERVALS.length - 1);
	});
});
