import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { GameState } from "../game/state.ts";
import {
	isStairsArrival,
	type StairsChoice,
	toStairsChoice,
	toStairsChoiceStep,
} from "./stairsChoice.ts";

const arena = buildArenaGameState(9, 9, 1);
/** The arena with its stairs at (5,4) and the player at `x`,4. */
const standingAt = (x: number, extra: Partial<GameState> = {}): GameState => ({
	...arena,
	stairs: { x: 5, y: 4 },
	player: { x, y: 4 },
	...extra,
});

const key = (
	keypress: Partial<Parameters<typeof toStairsChoiceStep>[1]>,
): Parameters<typeof toStairsChoiceStep>[1] => ({
	direction: undefined,
	isReturn: false,
	isEscape: false,
	...keypress,
});

describe("isStairsArrival", () => {
	it("is a step from beside the stairs onto them", () => {
		expect(isStairsArrival(standingAt(4), standingAt(5))).toBe(true);
	});

	it("is not standing on them already, nor stepping off them", () => {
		expect(isStairsArrival(standingAt(5), standingAt(5))).toBe(false);
		expect(isStairsArrival(standingAt(5), standingAt(6))).toBe(false);
	});

	it("is not a teleport onto them, a new floor, an ended run or floating over them", () => {
		const before = standingAt(2);
		const teleported = standingAt(5, {
			events: [
				...before.events,
				{
					type: "player-teleported",
					payload: { x: 5, y: 4, source: "teleport-scroll" },
				},
			],
		});
		expect(isStairsArrival(before, teleported)).toBe(false);
		expect(
			isStairsArrival(standingAt(4), standingAt(5, { floor: arena.floor + 1 })),
		).toBe(false);
		expect(
			isStairsArrival(standingAt(4), standingAt(5, { status: "dead" })),
		).toBe(false);
		expect(
			isStairsArrival(
				standingAt(4),
				standingAt(5, { levitationTurnsRemaining: 3 }),
			),
		).toBe(false);
	});

	it("does not count a teleport from an earlier turn still in the log", () => {
		const earlier = standingAt(4, {
			events: [
				{
					type: "player-teleported",
					payload: { x: 4, y: 4, source: "teleport-trap" },
				},
			],
		});
		expect(
			isStairsArrival(earlier, { ...earlier, player: { x: 5, y: 4 } }),
		).toBe(true);
	});
});

describe("toStairsChoice", () => {
	it("offers down and stay, and up too while carrying the amulet, the cursor on down", () => {
		expect(toStairsChoice(arena)).toEqual({
			options: ["descend", "stay"],
			cursor: 0,
		});
		expect(toStairsChoice({ ...arena, hasAmulet: true })).toEqual({
			options: ["descend", "ascend", "stay"],
			cursor: 0,
		});
	});
});

describe("toStairsChoiceStep", () => {
	const choice: StairsChoice = {
		options: ["descend", "ascend", "stay"],
		cursor: 0,
	};

	it("moves the cursor with ←→ or ↑↓, stopping at the ends", () => {
		expect(toStairsChoiceStep(choice, key({ direction: "east" }))).toEqual({
			choice: { ...choice, cursor: 1 },
		});
		expect(toStairsChoiceStep(choice, key({ direction: "west" }))).toEqual({
			choice,
		});
		expect(
			toStairsChoiceStep({ ...choice, cursor: 2 }, key({ direction: "south" })),
		).toEqual({ choice: { ...choice, cursor: 2 } });
		expect(
			toStairsChoiceStep({ ...choice, cursor: 2 }, key({ direction: "north" })),
		).toEqual({ choice: { ...choice, cursor: 1 } });
	});

	it("takes the option under the cursor on Enter", () => {
		expect(toStairsChoiceStep(choice, key({ isReturn: true }))).toEqual({
			choice: undefined,
			action: { type: "descend" },
		});
		expect(
			toStairsChoiceStep({ ...choice, cursor: 1 }, key({ isReturn: true })),
		).toEqual({ choice: undefined, action: { type: "ascend" } });
		expect(
			toStairsChoiceStep({ ...choice, cursor: 2 }, key({ isReturn: true })),
		).toEqual({ choice: undefined });
	});

	it("stays on Esc, and leaves the prompt open on any other key", () => {
		expect(toStairsChoiceStep(choice, key({ isEscape: true }))).toEqual({
			choice: undefined,
		});
		expect(toStairsChoiceStep(choice, key({ direction: "northeast" }))).toEqual(
			{ choice },
		);
		expect(toStairsChoiceStep(choice, key({}))).toEqual({ choice });
	});
});
