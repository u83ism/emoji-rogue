import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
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

const mountHook = (initial: Session | undefined) => {
	const clock = { now: 0 };
	const latest: { current?: GameSessionHold } = {};
	const Probe = (): null => {
		latest.current = useGameSession(
			() => initial,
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
	return { current, clock, unmount: view.unmount };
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
