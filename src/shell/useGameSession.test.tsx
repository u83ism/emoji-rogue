import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import {
	buildArenaGameState,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../game/initialState.ts";
import type { DashCommand } from "../game/keymap.ts";
import type { Direction, Enemy, GameState } from "../game/state.ts";
import { HELD_KEY_INTERVAL_MS } from "./restInterruption.ts";
import type { Session } from "./session.ts";
import { type GameSessionHold, useGameSession } from "./useGameSession.ts";

/* an awake zombie two tiles east of the player (4,4), out of sight in the dark */
const zombie: Enemy = {
	x: 6,
	y: 4,
	kind: "zombie",
	hp: 2,
	maxHp: 2,
	awake: true,
	speed: "normal",
	held: false,
	carried: [],
	mean: false,
	gazeUsed: false,
	confused: false,
	cancelled: false,
	invisible: false,
};

/** A dark arena: only the tiles next to the player are in view. */
const darkArena = (): GameState => {
	const state = buildArenaGameState(9, 9, 1);
	return {
		...state,
		rooms: state.rooms.map((room) => ({ ...room, dark: true })),
		enemies: [zombie],
	};
};

/** A lit arena of the real map's size (taking the stairs builds a real floor), the player at (4,4) and the stairs at `stairsX`,4. */
const stairsArena = (stairsX: number): GameState => ({
	...buildArenaGameState(DUNGEON_WIDTH, DUNGEON_HEIGHT, 1),
	player: { x: 4, y: 4 },
	stairs: { x: stairsX, y: 4 },
});

const mountHook = (initial: Session | undefined) => {
	const clock = { now: 0 };
	const latest: { current?: GameSessionHold } = {};
	const endedRuns: Session[] = [];
	const Probe = (): null => {
		latest.current = useGameSession(
			() => initial,
			(run) => endedRuns.push(run),
			() => clock.now,
		);
		return null;
	};
	const view = render(<Probe />);
	const current = (): GameSessionHold => {
		if (latest.current === undefined) {
			throw new Error("unreachable: the probe has rendered");
		}
		return latest.current;
	};
	return { current, clock, endedRuns, unmount: view.unmount };
};

const dashCommand = (direction: Direction): DashCommand => ({
	type: "dash",
	payload: { direction },
});

const settle = (): Promise<void> =>
	new Promise((resolve) => setTimeout(resolve, 20));

const turnOf = (hold: GameSessionHold): number =>
	hold.session?.state.turnsOnCurrentFloor ?? -1;

describe("useGameSession", () => {
	it("starts with the run it is given, nothing stopped", () => {
		const hook = mountHook(undefined);
		expect(hook.current().session).toBeUndefined();
		expect(hook.current().restInterrupted).toBe(false);
		hook.unmount();
	});

	it("drops a held rest once an enemy comes into view, and plays the next fresh press", async () => {
		const hook = mountHook({ state: darkArena(), replay: undefined });
		const start = turnOf(hook.current());
		const rest = async (at: number): Promise<void> => {
			hook.clock.now = at;
			hook.current().performPlayerAction({ type: "wait" });
			await settle();
		};
		/* the zombie walks up next to the player: in view now, the rest stops */
		await rest(0);
		expect(turnOf(hook.current())).toBe(start + 1);
		expect(hook.current().restInterrupted).toBe(true);
		/* the key's repeats, about 33 ms apart, play nothing */
		await rest(33);
		await rest(66);
		expect(turnOf(hook.current())).toBe(start + 1);
		expect(hook.current().restInterrupted).toBe(true);
		/* let go and press again: that rest plays */
		await rest(66 + HELD_KEY_INTERVAL_MS);
		expect(turnOf(hook.current())).toBe(start + 2);
		hook.unmount();
	});

	it("runs on a fresh Shift press, and drops the held key's repeats", async () => {
		const quiet = { ...buildArenaGameState(9, 9, 1), stairs: { x: 1, y: 1 } };
		const hook = mountHook({ state: quiet, replay: undefined });
		hook.current().performPlayerAction(dashCommand("east"));
		await settle();
		expect(hook.current().session?.state.player).toEqual({ x: 7, y: 4 });
		hook.clock.now = 33;
		hook.current().performPlayerAction(dashCommand("west"));
		await settle();
		expect(hook.current().session?.state.player).toEqual({ x: 7, y: 4 });
		hook.unmount();
	});

	it("opens the staircase prompt on walking onto the stairs, and plays nothing until a fresh choice", async () => {
		const arena = stairsArena(5);
		const hook = mountHook({ state: arena, replay: undefined });
		hook.current().performPlayerAction({
			type: "move",
			payload: { direction: "east" },
		});
		await settle();
		expect(hook.current().stairsChoice).toEqual({
			options: ["descend", "stay"],
			cursor: 0,
		});
		/* the walking key's repeats neither walk on nor move the cursor */
		hook.clock.now = 33;
		hook.current().performPlayerAction({
			type: "move",
			payload: { direction: "east" },
		});
		hook.clock.now = 66;
		hook.current().handleStairsChoiceKey({
			direction: "east",
			isReturn: false,
			isEscape: false,
		});
		await settle();
		expect(hook.current().session?.state.player).toEqual({ x: 5, y: 4 });
		expect(hook.current().stairsChoice?.cursor).toBe(0);
		/* a fresh Enter takes the stairs */
		hook.clock.now = 66 + HELD_KEY_INTERVAL_MS;
		hook.current().handleStairsChoiceKey({
			direction: undefined,
			isReturn: true,
			isEscape: false,
		});
		await settle();
		expect(hook.current().session?.state.floor).toBe(arena.floor + 1);
		expect(hook.current().stairsChoice).toBeUndefined();
		hook.unmount();
	});

	it("closes the prompt on Esc, staying on the stairs, and opens it after a run onto them", async () => {
		/* a run stops beside the stairs (do_run()), so this one starts next to them */
		const arena = stairsArena(5);
		const hook = mountHook({ state: arena, replay: undefined });
		hook.current().performPlayerAction(dashCommand("east"));
		await settle();
		expect(hook.current().session?.state.player).toEqual({ x: 5, y: 4 });
		expect(hook.current().stairsChoice?.cursor).toBe(0);
		hook.clock.now = HELD_KEY_INTERVAL_MS;
		hook.current().handleStairsChoiceKey({
			direction: undefined,
			isReturn: false,
			isEscape: true,
		});
		await settle();
		expect(hook.current().stairsChoice).toBeUndefined();
		expect(hook.current().session?.state.floor).toBe(arena.floor);
		/* waiting on the stairs does not open it again */
		hook.clock.now = 2 * HELD_KEY_INTERVAL_MS;
		hook.current().performPlayerAction({ type: "wait" });
		await settle();
		expect(hook.current().stairsChoice).toBeUndefined();
		hook.unmount();
	});

	it("plays keys piled up behind a frame, each on the turn the one before it left", async () => {
		const hook = mountHook({ state: darkArena(), replay: undefined });
		const start = turnOf(hook.current());
		const { performPlayerAction } = hook.current();
		performPlayerAction({ type: "search" });
		hook.clock.now = HELD_KEY_INTERVAL_MS;
		performPlayerAction({ type: "search" });
		await settle();
		expect(turnOf(hook.current())).toBe(start + 2);
		hook.unmount();
	});

	it("hands the run to onRunEnd once, from the key that stopped it", async () => {
		const hook = mountHook({ state: darkArena(), replay: undefined });
		const { performPlayerAction } = hook.current();
		performPlayerAction({ type: "quit" });
		expect(hook.endedRuns.map((run) => run.state.status)).toEqual(["exited"]);
		hook.clock.now = HELD_KEY_INTERVAL_MS;
		performPlayerAction({ type: "search" });
		await settle();
		expect(hook.endedRuns).toHaveLength(1);
		hook.unmount();
	});

	it("clears the stop when the run is replaced", async () => {
		const hook = mountHook({ state: darkArena(), replay: undefined });
		hook.current().performPlayerAction({ type: "wait" });
		await settle();
		expect(hook.current().restInterrupted).toBe(true);
		hook.current().setSession(undefined);
		await settle();
		expect(hook.current().restInterrupted).toBe(false);
		hook.unmount();
	});
});
