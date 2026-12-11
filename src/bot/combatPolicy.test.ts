import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { GameState, HeldItem } from "../game/state.ts";
import {
	decideWeaponToThrow,
	findAdjacentEnemyDirection,
	shouldRestToHeal,
} from "./combatPolicy.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
	type SeenEnemy,
} from "./knowledge.ts";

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

const dagger: HeldItem = {
	itemId: 5,
	kind: "weapon",
	weaponKind: "dagger",
	hitBonus: 0,
	damageBonus: 0,
	cursed: false,
	equipped: false,
	quantity: 3,
};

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

	it("does not wake a sleeping monster too dangerous to fight", () => {
		const state = { ...arena(), playerHp: 5 };
		const sleeper = seen(4, 3, { kind: "hobgoblin", awake: false });
		expect(
			findAdjacentEnemyDirection(state, knowing(state, [sleeper])),
		).toBeUndefined();
	});
});

describe("decideWeaponToThrow", () => {
	it("throws a held dagger at an awake monster in line", () => {
		const state = { ...arena(), inventory: [dagger] };
		expect(decideWeaponToThrow(state, knowing(state, [seen(4, 1)]))).toEqual({
			itemId: 5,
			direction: "north",
		});
	});

	it("does not throw at a monster that may be asleep", () => {
		const state = { ...arena(), inventory: [dagger] };
		expect(
			decideWeaponToThrow(
				state,
				knowing(state, [seen(4, 1, { awake: false })]),
			),
		).toBeUndefined();
	});

	it("does not throw at a monster in reach", () => {
		const state = { ...arena(), inventory: [dagger] };
		expect(
			decideWeaponToThrow(state, knowing(state, [seen(4, 3)])),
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
