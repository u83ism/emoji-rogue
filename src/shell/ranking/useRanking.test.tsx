import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../../game/initialState.ts";
import type { RankingEntry } from "./ranking.ts";
import {
	type RankingHold,
	type RankingStore,
	useRanking,
} from "./useRanking.ts";

/** A store over an in-memory list, counting saves. */
const buildStore = (initial: readonly RankingEntry[] = []) => {
	let saved = initial;
	let saveCount = 0;
	const store: RankingStore = {
		loadRanking: () => saved,
		saveRanking: (ranking) => {
			saved = ranking;
			saveCount += 1;
		},
	};
	return { store, saved: () => saved, saveCount: () => saveCount };
};

const mountHook = (store: RankingStore) => {
	const latest: { current?: RankingHold } = {};
	const Probe = (): null => {
		latest.current = useRanking(store);
		return null;
	};
	const view = render(<Probe />);
	const current = (): RankingHold => {
		if (latest.current === undefined) {
			throw new Error("unreachable: the probe has rendered");
		}
		return latest.current;
	};
	return { current, unmount: view.unmount };
};

const settle = (): Promise<void> =>
	new Promise((resolve) => setTimeout(resolve, 20));

/* gold makes a score above 0 — a score of 0 never ranks */
const finishedRun = {
	...buildDungeonGameState(80, 24, 1),
	status: "dead" as const,
	goldCollected: 120,
};

describe("useRanking", () => {
	it("starts with the stored ranking and no last run", () => {
		const { store } = buildStore();
		const hook = mountHook(store);
		expect(hook.current().ranking).toEqual([]);
		expect(hook.current().lastEntry).toBeUndefined();
		expect(hook.current().lastRank).toBeUndefined();
		hook.unmount();
	});

	it("records a finished run, saves it and remembers where it placed", async () => {
		const backing = buildStore();
		const hook = mountHook(backing.store);
		hook.current().saveRunToRanking(finishedRun);
		await settle();
		expect(backing.saveCount()).toBe(1);
		expect(backing.saved()).toHaveLength(1);
		expect(hook.current().ranking).toEqual(backing.saved());
		expect(hook.current().lastEntry).toEqual(backing.saved()[0]);
		expect(hook.current().lastRank).toBe(0);
		hook.unmount();
	});

	it("ignores a run that is still going", async () => {
		const backing = buildStore();
		const hook = mountHook(backing.store);
		hook.current().saveRunToRanking({ ...finishedRun, status: "playing" });
		await settle();
		expect(backing.saveCount()).toBe(0);
		expect(hook.current().lastEntry).toBeUndefined();
		hook.unmount();
	});
});
