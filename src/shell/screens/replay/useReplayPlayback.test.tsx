import { Text } from "ink";
import { render } from "ink-testing-library";
import { describe, expect, it, vi } from "vitest";
import type { Replay } from "../../../game/format/replay.ts";
import {
	type ReplayHold,
	type ReplayStore,
	useReplayPlayback,
} from "./useReplayPlayback.ts";

const replay: Replay = {
	width: 80,
	height: 24,
	seed: 42,
	actions: [{ type: "wait" }, { type: "search" }],
};

/** Renders the hook and hands back its latest hold. */
const renderHold = (store: ReplayStore, isActive: boolean) => {
	const holds: ReplayHold[] = [];
	const Probe = () => {
		holds.push(useReplayPlayback(store, isActive));
		return <Text>probe</Text>;
	};
	const view = render(<Probe />);
	return { view, latest: (): ReplayHold | undefined => holds.at(-1) };
};

describe("useReplayPlayback", () => {
	it("has no replay when the store has none, and keeps one once saved", async () => {
		const saved: Replay[] = [];
		const { view, latest } = renderHold(
			{
				loadReplay: () => undefined,
				saveReplay: (written) => saved.push(written),
			},
			false,
		);
		expect(latest()?.hasReplay).toBe(false);
		latest()?.saveReplay(replay);
		await vi.waitFor(() => expect(latest()?.hasReplay).toBe(true));
		expect(saved).toEqual([replay]);
		view.unmount();
	});

	it("starts the replay as its screen comes up, and plays it to the end", async () => {
		const { view, latest } = renderHold(
			{ loadReplay: () => replay, saveReplay: () => {} },
			true,
		);
		await vi.waitFor(() => expect(latest()?.playback?.step).toBe(2));
		view.unmount();
	});

	it("starts nothing while the screen is not up", async () => {
		const { view, latest } = renderHold(
			{ loadReplay: () => replay, saveReplay: () => {} },
			false,
		);
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(latest()?.playback).toBeUndefined();
		view.unmount();
	});
});
