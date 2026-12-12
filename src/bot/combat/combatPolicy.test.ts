import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState } from "../../game/state.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
	type SeenEnemy,
} from "../perception/knowledge.ts";
import {
	decideBlindStep,
	findAdjacentEnemyDirection,
	shouldRestToHeal,
} from "./combatPolicy.ts";

const arena = (): GameState => buildArenaGameState(9, 9, 1);

const seen = (
	x: number,
	y: number,
	extra: Partial<SeenEnemy> = {},
): SeenEnemy => ({
	x,
	y,
	kind: "bat",
	speed: "normal",
	held: false,
	cancelled: false,
	awake: true,
	stillTurns: 0,
	damageTaken: 0,
	estimatedHp: 4.5,
	...extra,
});

const knowing = (
	state: GameState,
	enemies: readonly SeenEnemy[],
): BotKnowledge => ({
	...deriveNextBotKnowledge(state, buildInitialBotKnowledge(), undefined),
	enemies,
});

describe("findAdjacentEnemyDirection", () => {
	it("is undefined with nobody in reach", () => {
		const state = arena();
		expect(
			findAdjacentEnemyDirection(state, knowing(state, [seen(4, 2)])),
		).toBe(undefined);
	});

	it("points at a monster next to the player, diagonals included", () => {
		const state = arena();
		expect(
			findAdjacentEnemyDirection(state, knowing(state, [seen(5, 5)])),
		).toBe("southeast");
	});

	it("leaves a held monster alone", () => {
		const state = arena();
		expect(
			findAdjacentEnemyDirection(
				state,
				knowing(state, [seen(4, 3, { held: true })]),
			),
		).toBeUndefined();
	});

	it("does not strike a monster that may be asleep while hallucinating", () => {
		const state = { ...arena(), hallucinatingTurnsRemaining: 20 };
		expect(
			findAdjacentEnemyDirection(
				state,
				knowing(state, [seen(4, 3, { awake: false })]),
			),
		).toBeUndefined();
	});

	it("does not wake a sleeping monster too dangerous to fight", () => {
		const state = { ...arena(), playerHp: 5 };
		const sleeper = seen(4, 3, { kind: "hobgoblin", awake: false });
		expect(
			findAdjacentEnemyDirection(state, knowing(state, [sleeper])),
		).toBeUndefined();
	});
});

describe("shouldRestToHeal", () => {
	it("rests when wounded with nothing awake in sight", () => {
		const state = { ...arena(), playerHp: 3 };
		expect(shouldRestToHeal(state, knowing(state, []))).toBe(true);
	});

	it("does not rest with an awake monster in sight", () => {
		const state = { ...arena(), playerHp: 3 };
		expect(shouldRestToHeal(state, knowing(state, [seen(1, 1)]))).toBe(false);
	});

	it("does not rest when weak with hunger", () => {
		const state = { ...arena(), playerHp: 3, hungerStage: "weak" as const };
		expect(shouldRestToHeal(state, knowing(state, []))).toBe(false);
	});
});

describe("decideBlindStep", () => {
	it("goes on the way it was pacing while that way is open", () => {
		const state = arena();
		expect(decideBlindStep(state, knowing(state, []), "east")).toEqual({
			action: { type: "move", payload: { direction: "east" } },
			direction: "east",
		});
	});

	it("turns back at a wall", () => {
		const state = { ...arena(), player: { x: 7, y: 4 } };
		expect(decideBlindStep(state, knowing(state, []), "east").direction).toBe(
			"west",
		);
	});

	it("waits with no known floor around", () => {
		const state = arena();
		const knowledge = {
			...knowing(state, []),
			knownTerrain: state.terrain.map((column) => column.map(() => 1)),
		};
		expect(decideBlindStep(state, knowledge, undefined)).toEqual({
			action: { type: "search" },
			direction: undefined,
		});
	});
});
