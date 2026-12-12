import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildEventLog, type GameEvent } from "../../../game/events.ts";
import { buildArenaGameState } from "../../../game/initialState.ts";
import type { GameState } from "../../../game/state.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import {
	calculateInitialRevealed,
	countNewEvents,
	LOG_SCROLL_INTERVAL_MS,
	LogLines,
	listLogLines,
} from "./logLines.tsx";

const descended = (floor: number): GameEvent => ({
	type: "floor-descended",
	payload: { floor },
});

describe("countNewEvents", () => {
	it("counts what the reducer's buildEventLog appended", () => {
		const before = buildEventLog([], [descended(1), descended(2)]);
		const after = buildEventLog(before, [descended(3), descended(4)]);
		expect(countNewEvents(before, after)).toBe(2);
		/* a turn with nothing new keeps the same log */
		expect(countNewEvents(after, buildEventLog(after, []))).toBe(0);
	});

	it("still counts right once the log is full and drops its oldest", () => {
		const full = buildEventLog(
			[],
			Array.from({ length: 20 }, (_unused, index) => descended(index)),
		);
		const after = buildEventLog(full, [descended(99)]);
		expect(after.length).toBe(20);
		expect(countNewEvents(full, after)).toBe(1);
	});

	it("counts everything as new from an empty log, or when the old last event dropped out", () => {
		expect(countNewEvents([], [descended(1)])).toBe(1);
		expect(countNewEvents([descended(1)], [descended(2), descended(3)])).toBe(
			2,
		);
	});
});

describe("calculateInitialRevealed", () => {
	it("shows the first new line at once, nothing on a quiet turn", () => {
		expect(calculateInitialRevealed(0, 3)).toBe(0);
		expect(calculateInitialRevealed(1, 3)).toBe(1);
		expect(calculateInitialRevealed(3, 3)).toBe(1);
	});

	it("counts the new lines that would scroll past unseen as shown", () => {
		/* of 5 new lines, only the last 3 ever show: the first of those at once */
		expect(calculateInitialRevealed(5, 3)).toBe(3);
	});
});

describe("listLogLines", () => {
	const events = [1, 2, 3, 4, 5].map(descended);

	it("shows the last lines, bright for the latest turn and dim before it", () => {
		const lines = listLogLines(events, 2, 2, 3);
		expect(lines.map((line) => line.eventIndex)).toEqual([2, 3, 4]);
		expect(lines.map((line) => line.isFresh)).toEqual([false, true, true]);
	});

	it("holds back the lines not yet scrolled in", () => {
		const lines = listLogLines(events, 2, 1, 3);
		expect(lines.map((line) => line.eventIndex)).toEqual([1, 2, 3]);
		expect(lines.at(-1)?.isFresh).toBe(true);
	});

	it("dims every line after a turn where nothing happened", () => {
		expect(listLogLines(events, 0, 0, 3).every((line) => !line.isFresh)).toBe(
			true,
		);
	});
});

describe("LogLines", () => {
	const wait = (ms: number): Promise<void> =>
		new Promise((resolve) => setTimeout(resolve, ms));

	it("shows a turn's first new line at once, then scrolls the rest in one at a time", async () => {
		const start: GameState = {
			...buildArenaGameState(9, 3, 1),
			events: buildEventLog([], [descended(1)]),
		};
		const view = render(<LogLines wording={JA_WORDING} state={start} />);
		const next: GameState = {
			...start,
			events: buildEventLog(start.events, [descended(2), descended(3)]),
		};
		view.rerender(<LogLines wording={JA_WORDING} state={next} />);
		await wait(10);
		/* the first line keeps pace with the map, which has already changed */
		expect(view.lastFrame()).toContain("2階");
		expect(view.lastFrame()).not.toContain("3階");
		await wait(LOG_SCROLL_INTERVAL_MS * 2);
		const frame = view.lastFrame() ?? "";
		view.unmount();
		expect(frame).toMatch(/1階に降りた\n2階に降りた\n3階に降りた/);
	});
});
