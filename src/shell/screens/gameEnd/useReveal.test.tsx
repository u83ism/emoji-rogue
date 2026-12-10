import { Text } from "ink";
import { render } from "ink-testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RevealPlay } from "./gameEndSteps.ts";
import { type RevealProgress, useReveal } from "./useReveal.ts";

/** Shows the hook's progress, rounded to tenths, and hands it out to the test. */
const Probe = ({
	play,
	onReveal,
}: {
	readonly play: RevealPlay | undefined;
	readonly onReveal: (reveal: RevealProgress) => void;
}) => {
	const reveal = useReveal(play);
	onReveal(reveal);
	return <Text>{reveal.progress.toFixed(1)}</Text>;
};

/** Lets `ms` pass on the fake clock, then runs a few ticks (see floorArrivalView.test.tsx). */
const letTimePass = async (ms: number): Promise<void> => {
	vi.setSystemTime(Date.now() + ms);
	await vi.advanceTimersByTimeAsync(100);
};

const tombstone: RevealPlay = { key: "game-end:0", durationMs: 1000 };

describe("useReveal", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("runs from 0 to 1 over the page's time", async () => {
		vi.useFakeTimers();
		const view = render(<Probe play={tombstone} onReveal={() => {}} />);
		expect(view.lastFrame()).toBe("0.0");
		await letTimePass(1500);
		expect(view.lastFrame()).toBe("1.0");
		view.unmount();
	});

	it("starts over on another page, and ends at once when skipped", async () => {
		vi.useFakeTimers();
		let latest: RevealProgress | undefined;
		const keep = (reveal: RevealProgress): void => {
			latest = reveal;
		};
		const view = render(<Probe play={tombstone} onReveal={keep} />);
		await letTimePass(1500);
		view.rerender(
			<Probe play={{ key: "ranking", durationMs: 1000 }} onReveal={keep} />,
		);
		expect(view.lastFrame()).toBe("0.0");
		latest?.skip();
		await vi.advanceTimersByTimeAsync(30);
		expect(view.lastFrame()).toBe("1.0");
		view.unmount();
	});

	it("shows everything with nothing to play", () => {
		const view = render(<Probe play={undefined} onReveal={() => {}} />);
		expect(view.lastFrame()).toBe("1.0");
		view.unmount();
	});
});
