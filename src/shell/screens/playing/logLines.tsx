import { Text } from "ink";
import { useEffect, useState } from "react";
import type { GameEvent } from "../../../game/events.ts";
import type { GameState } from "../../../game/state.ts";
import type { Wording } from "../../i18n/wording.ts";

// The log lines under the map. Several events in one turn used to replace
// all three lines at once, too fast to tell which was newest (2026-12-06,
// 本人). Now a turn's new lines scroll in from the bottom one at a time, and
// lines from earlier turns are dimmed. Shell display state only: which
// events are new is worked out by comparing with the previous state's log,
// and the clock lives here — nothing enters GameState, saves or replays.

/** Lines shown under the map. */
export const LOG_LINE_COUNT = 3;

/**
 * How long each new line takes to scroll in — 70 at first, slowed on the
 * human's "too fast" to 150 (2026-12-06), then to 400 (2026-12-07): with no
 * map animation to keep pace with, the human judged 400 the safest balance
 * between the log lagging the map and the log being readable.
 */
export const LOG_SCROLL_INTERVAL_MS = 400;

/** Death and victory get their own color to stand out from ordinary log lines. */
export const toLogLineStyle = (
	event: GameEvent,
): { readonly color?: string; readonly bold?: boolean } => {
	if (event.type === "player-died") {
		return { color: "red", bold: true };
	}
	if (event.type === "game-won") {
		return { color: "green", bold: true };
	}
	return {};
};

/**
 * How many events at the end of `current` came after `previous`'s last one.
 * The reducer appends to the log without copying the events already in it
 * (buildEventLog), so the previous last event is found by identity; when it
 * has dropped out of the window, every event counts as new.
 */
export const countNewEvents = (
	previous: readonly GameEvent[],
	current: readonly GameEvent[],
): number => {
	const last = previous.at(-1);
	if (last === undefined) {
		return current.length;
	}
	const index = current.lastIndexOf(last);
	return index === -1 ? current.length : current.length - 1 - index;
};

export interface LogLine {
	readonly event: GameEvent;
	/** Its position in the whole log — a stable React key. */
	readonly eventIndex: number;
	/** From the latest turn: drawn bright, the rest dimmed. */
	readonly isFresh: boolean;
}

/**
 * The lines on screen while `revealed` of the latest turn's `newCount`
 * events have scrolled in: the last `lineCount` events up to that point.
 */
export const listLogLines = (
	events: readonly GameEvent[],
	newCount: number,
	revealed: number,
	lineCount: number,
): readonly LogLine[] => {
	const end = events.length - (newCount - revealed);
	const start = Math.max(0, end - lineCount);
	return events.slice(start, end).map((event, offset) => ({
		event,
		eventIndex: start + offset,
		isFresh: start + offset >= events.length - newCount,
	}));
};

/**
 * How many of a turn's `newCount` events are on screen the moment the turn
 * lands. The first is shown at once: it is usually the player's own action
 * ("たおした!"), and the map has already changed with it — waiting a beat
 * made the log lag behind the map (2026-12-06, 本人). Of more than
 * `lineCount` new events, the ones before the last `lineCount` never show,
 * so they count as shown too.
 */
export const calculateInitialRevealed = (
	newCount: number,
	lineCount: number,
): number => (newCount === 0 ? 0 : Math.max(1, newCount - lineCount + 1));

interface LogScroll {
	readonly state: GameState;
	readonly newCount: number;
	readonly revealed: number;
}

/**
 * Scrolls a new state's events in. A state that arrives mid-scroll starts
 * over from it, so a held key never lets the scroll fall behind. The first
 * new line shows at once (calculateInitialRevealed); the rest scroll in.
 */
const useLogScroll = (state: GameState): LogScroll => {
	const [scroll, setScroll] = useState<LogScroll>({
		state,
		newCount: 0,
		revealed: 0,
	});
	const current =
		scroll.state === state
			? scroll
			: (() => {
					const newCount = countNewEvents(scroll.state.events, state.events);
					return {
						state,
						newCount,
						revealed: calculateInitialRevealed(newCount, LOG_LINE_COUNT),
					};
				})();
	if (current !== scroll) {
		setScroll(current);
	}
	useEffect(() => {
		if (current.revealed >= current.newCount) {
			return;
		}
		const timer = setTimeout(
			() => setScroll({ ...current, revealed: current.revealed + 1 }),
			LOG_SCROLL_INTERVAL_MS,
		);
		return () => clearTimeout(timer);
	}, [current]);
	return current;
};

export const LogLines = ({
	state,
	wording,
}: {
	readonly state: GameState;
	readonly wording: Wording;
}) => {
	const scroll = useLogScroll(state);
	return (
		<>
			{listLogLines(
				state.events,
				scroll.newCount,
				scroll.revealed,
				LOG_LINE_COUNT,
			).map(({ event, eventIndex, isFresh }) => (
				<Text key={eventIndex} dimColor={!isFresh} {...toLogLineStyle(event)}>
					{wording.eventMessages.formatEvent(
						event,
						state.identifiedItemKinds,
						state.appearances,
					)}
				</Text>
			))}
		</>
	);
};
