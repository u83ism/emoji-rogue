import { useInput } from "ink";
import { useEffect, useState } from "react";
import type { Replay } from "../../../game/format/replay.ts";
import { isTerminalLargeEnough, useTerminalSize } from "../terminalFit.tsx";
import {
	buildReplayPlayback,
	calculatePlaybackInterval,
	deriveNextReplayPlayback,
	deriveReplayPlayback,
	isPlaybackFinished,
	type ReplayPlayback,
} from "./replayPlayback.ts";

// The app's hold on the last replay: the one recorded (read at boot, then
// each finished run's), and the playback of it while リプレイ is on screen.
// Reading and writing go through the platform, like the ranking.

export interface ReplayStore {
	/** The last recorded replay — undefined when none, or it cannot be read. */
	readonly loadReplay: () => Replay | undefined;
	readonly saveReplay: (replay: Replay) => void;
}

export interface ReplayHold {
	readonly hasReplay: boolean;
	/** The replay being watched — undefined before リプレイ is first opened. */
	readonly playback: ReplayPlayback | undefined;
	/** Keeps a finished run's replay as the last one, and saves it. */
	readonly saveReplay: (replay: Replay) => void;
}

/**
 * `isWatching`: whether the リプレイ screen is up. Entering it starts the
 * last replay from its first action; the clock and the keys run only while
 * it is up and the terminal can show it (keys pressed blind, on the "make
 * room" note, are not played — as in the run).
 */
export const useReplayPlayback = (
	store: ReplayStore,
	isWatching: boolean,
): ReplayHold => {
	const [replay, setReplay] = useState(store.loadReplay);
	const [playback, setPlayback] = useState<ReplayPlayback | undefined>(
		undefined,
	);
	/* what the playback was last started from: coming onto the screen (or a
	   new replay while on it) starts it over while rendering, so no frame
	   shows the last viewing — or none — before the first action */
	const [startedFrom, setStartedFrom] = useState<{
		readonly isWatching: boolean;
		readonly replay: Replay | undefined;
	}>({ isWatching: false, replay });
	const terminalSize = useTerminalSize();
	const isActive = isWatching && isTerminalLargeEnough(terminalSize);
	if (startedFrom.isWatching !== isWatching || startedFrom.replay !== replay) {
		setStartedFrom({ isWatching, replay });
		if (isWatching) {
			setPlayback(replay && buildReplayPlayback(replay));
		}
	}
	useInput(
		(input, key) =>
			setPlayback(
				(current) => current && deriveReplayPlayback(current, input, key),
			),
		{ isActive },
	);
	useEffect(() => {
		if (
			!isActive ||
			playback === undefined ||
			playback.paused ||
			isPlaybackFinished(playback)
		) {
			return;
		}
		const timer = setTimeout(
			() =>
				setPlayback((current) => current && deriveNextReplayPlayback(current)),
			calculatePlaybackInterval(playback),
		);
		return () => clearTimeout(timer);
	}, [isActive, playback]);
	const saveReplay = (finished: Replay): void => {
		store.saveReplay(finished);
		setReplay(finished);
	};
	return { hasReplay: replay !== undefined, playback, saveReplay };
};
