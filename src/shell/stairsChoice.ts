import type { Action, Direction, GameState } from "../game/state.ts";

// Stepping onto the staircase asks whether to take it, with a cursor
// (2026-12-07, the human's wish, as the Mystery Dungeon games do; decided
// with the human: only on walking onto it, never while levitating, the
// amulet adds "up", `>`/`<` stay for after a "stay"). The choice is the
// shell's, like the held-rest stop: what it plays is the same descend /
// ascend action the keys give, so rules, saves and replays are untouched.

/** What the staircase prompt offers. */
export type StairsOption = "descend" | "ascend" | "stay";

/** The open prompt: its options, top to bottom, and the one under the cursor. */
export type StairsChoice = {
	readonly options: readonly StairsOption[];
	readonly cursor: number;
};

/** The fields of a keypress the prompt reads. */
export type StairsKeypress = {
	readonly direction: Direction | undefined;
	readonly isReturn: boolean;
	readonly isEscape: boolean;
};

/** The prompt after one keypress (undefined once it is closed), and the action it chose, if any. */
export type StairsChoiceStep = {
	readonly choice: StairsChoice | undefined;
	readonly action?: Action;
};

const isOnStairs = (state: GameState): boolean =>
	state.player.x === state.stairs.x && state.player.y === state.stairs.y;

/** Whether the turn from `before` to `after` teleported the player (a scroll, a trap, the ring). */
const hasTeleported = (before: GameState, after: GameState): boolean => {
	const earlier = new Set(before.events);
	return after.events.some(
		(event) => !earlier.has(event) && event.type === "player-teleported",
	);
};

/**
 * Whether the player walked onto the staircase from `before` to `after` —
 * not arrived on a new floor, not teleported there, not stood on it already
 * (waiting, searching), and not floating over it (a levitating player
 * cannot take it).
 */
export const isStairsArrival = (before: GameState, after: GameState): boolean =>
	after.status === "playing" &&
	after.floor === before.floor &&
	isOnStairs(after) &&
	!isOnStairs(before) &&
	after.levitationTurnsRemaining === 0 &&
	!hasTeleported(before, after);

/** The prompt as it opens: "down" first under the cursor, "up" too while carrying the amulet. */
export const toStairsChoice = (state: GameState): StairsChoice => ({
	options: state.hasAmulet
		? ["descend", "ascend", "stay"]
		: ["descend", "stay"],
	cursor: 0,
});

const CURSOR_MOVES: Readonly<Record<Direction, number>> = {
	north: -1,
	west: -1,
	south: 1,
	east: 1,
	northwest: 0,
	northeast: 0,
	southwest: 0,
	southeast: 0,
};

/** The action a chosen option plays — none for "stay". */
const toOptionAction = (option: StairsOption): Action | undefined => {
	switch (option) {
		case "descend":
			return { type: "descend" };
		case "ascend":
			return { type: "ascend" };
		case "stay":
			return undefined;
	}
};

/**
 * One keypress on the open prompt: a direction moves the cursor (stopping
 * at the ends), Enter takes the option under it, Esc stays. Any other key
 * leaves it open — nothing plays until a choice is made.
 */
export const toStairsChoiceStep = (
	choice: StairsChoice,
	keypress: StairsKeypress,
): StairsChoiceStep => {
	if (keypress.isEscape) {
		return { choice: undefined };
	}
	if (keypress.isReturn) {
		const option = choice.options[choice.cursor] ?? "stay";
		const action = toOptionAction(option);
		return action === undefined
			? { choice: undefined }
			: { choice: undefined, action };
	}
	if (keypress.direction === undefined) {
		return { choice };
	}
	const cursor = Math.min(
		Math.max(choice.cursor + CURSOR_MOVES[keypress.direction], 0),
		choice.options.length - 1,
	);
	return { choice: { ...choice, cursor } };
};
