import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
	type SeenEnemy,
} from "../perception/knowledge.ts";
import { decideRangedAttack, shouldKeepBow } from "./rangedPolicy.ts";

const arena = (): GameState => buildArenaGameState(9, 9, 1);

const seen = (
	x: number,
	y: number,
	extra: Partial<SeenEnemy> = {},
): SeenEnemy => ({
	x,
	y,
	kind: "hobgoblin",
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

const weapon = (
	itemId: number,
	weaponKind: "mace" | "short-bow" | "arrow" | "dagger",
	extra: Partial<Extract<HeldItem, { kind: "weapon" }>> = {},
): HeldItem => ({
	itemId,
	kind: "weapon",
	weaponKind,
	hitBonus: 0,
	damageBonus: 0,
	cursed: false,
	equipped: false,
	quantity: 1,
	...extra,
});

const mace = weapon(1, "mace", { equipped: true });
const bow = weapon(2, "short-bow");
const arrows = weapon(3, "arrow", { quantity: 20 });

describe("decideRangedAttack", () => {
	it("throws a dagger at an awake monster in line", () => {
		const state = { ...arena(), inventory: [mace, weapon(5, "dagger")] };
		expect(
			decideRangedAttack(state, knowing(state, [seen(4, 2)]))?.action,
		).toEqual({
			type: "throw-item",
			payload: { itemId: 5, direction: "north" },
		});
	});

	it("does nothing at a monster that may be asleep", () => {
		const state = { ...arena(), inventory: [mace, weapon(5, "dagger")] };
		expect(
			decideRangedAttack(state, knowing(state, [seen(4, 2, { awake: false })])),
		).toBeUndefined();
	});

	it("takes up the bow for a monster three tiles off", () => {
		const state = { ...arena(), inventory: [mace, bow, arrows] };
		expect(
			decideRangedAttack(state, knowing(state, [seen(4, 1)]))?.action,
		).toEqual({ type: "use-item", payload: { itemId: 2 } });
	});

	it("shoots an arrow with the bow in hand", () => {
		const state = {
			...arena(),
			inventory: [
				{ ...mace, equipped: false },
				{ ...bow, equipped: true },
				arrows,
			],
		};
		expect(
			decideRangedAttack(state, knowing(state, [seen(4, 2)]))?.action,
		).toEqual({
			type: "throw-item",
			payload: { itemId: 3, direction: "north" },
		});
	});

	it("draws the melee weapon back once a sturdy monster is next to the player", () => {
		const state = {
			...arena(),
			inventory: [
				{ ...mace, equipped: false },
				{ ...bow, equipped: true },
				arrows,
			],
		};
		expect(
			decideRangedAttack(
				state,
				knowing(state, [seen(4, 3, { estimatedHp: 20 })]),
			)?.action,
		).toEqual({ type: "use-item", payload: { itemId: 1 } });
	});

	it("shoots point-blank at a monster about one arrow from dead", () => {
		const state = {
			...arena(),
			inventory: [
				{ ...mace, equipped: false },
				{ ...bow, equipped: true },
				arrows,
			],
		};
		expect(
			decideRangedAttack(
				state,
				knowing(state, [seen(4, 3, { estimatedHp: 2 })]),
			)?.action,
		).toEqual({
			type: "throw-item",
			payload: { itemId: 3, direction: "north" },
		});
	});

	it("does not swap away from a weapon whose curse showed", () => {
		const state = {
			...arena(),
			inventory: [{ ...mace, cursed: true }, bow, arrows],
		};
		expect(
			decideRangedAttack(state, knowing(state, [seen(4, 1)])),
		).toBeUndefined();
	});
});

describe("shouldKeepBow", () => {
	it("keeps the bow while an awake monster is in sight but not in reach", () => {
		const state = {
			...arena(),
			inventory: [
				{ ...mace, equipped: false },
				{ ...bow, equipped: true },
			],
		};
		expect(shouldKeepBow(state, knowing(state, [seen(4, 1)]))).toBe(true);
		expect(shouldKeepBow(state, knowing(state, []))).toBe(false);
	});
});
