import { Text } from "ink";
import { render } from "ink-testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type AnimationClock, useAnimationClock } from "./useAnimationClock.ts";

/** Shows whether the clock is past 1 s, and hands the clock out to the test. */
const Probe = ({
	animationKey,
	onClock,
}: {
	readonly animationKey: string | undefined;
	readonly onClock: (clock: AnimationClock) => void;
}) => {
	const clock = useAnimationClock(animationKey, 1000);
	onClock(clock);
	return <Text>{clock.elapsedMs >= 1000 ? "over" : "playing"}</Text>;
};

/** Lets `ms` pass on the fake clock, then runs a few ticks. */
const letTimePass = async (ms: number): Promise<void> => {
	vi.setSystemTime(Date.now() + ms);
	await vi.advanceTimersByTimeAsync(100);
};

describe("useAnimationClock", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("ticks until its time has passed", async () => {
		vi.useFakeTimers();
		const view = render(<Probe animationKey="a" onClock={() => {}} />);
		expect(view.lastFrame()).toBe("playing");
		await letTimePass(1500);
		expect(view.lastFrame()).toBe("over");
		view.unmount();
	});

	it("starts over on another key, and is over at once when skipped", async () => {
		vi.useFakeTimers();
		let latest: AnimationClock | undefined;
		const keep = (clock: AnimationClock): void => {
			latest = clock;
		};
		const view = render(<Probe animationKey="a" onClock={keep} />);
		await letTimePass(1500);
		view.rerender(<Probe animationKey="b" onClock={keep} />);
		expect(view.lastFrame()).toBe("playing");
		latest?.skip();
		await vi.advanceTimersByTimeAsync(30);
		expect(view.lastFrame()).toBe("over");
		expect(latest?.elapsedMs).toBe(Number.POSITIVE_INFINITY);
		view.unmount();
	});

	it("stays still with no key", async () => {
		vi.useFakeTimers();
		const view = render(<Probe animationKey={undefined} onClock={() => {}} />);
		const before = view.frames.length;
		await vi.advanceTimersByTimeAsync(300);
		expect(view.frames.length).toBe(before);
		view.unmount();
	});
});
