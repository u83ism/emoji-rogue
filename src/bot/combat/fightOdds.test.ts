import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState } from "../../game/state.ts";
import {
	buildInitialBotKnowledge,
	type SeenEnemy,
} from "../perception/knowledge.ts";
import {
	calculateEnemyDamagePerTurn,
	calculateEnemyMaxDamagePerTurn,
	calculateExpectedFightDamage,
	calculateTurnsToDefeat,
	findAwakeEnemiesWithinReach,
	isFightTooRisky,
} from "./fightOdds.ts";

const arena = (): GameState => buildArenaGameState(9, 9, 1);

const seen = (extra: Partial<SeenEnemy> = {}): SeenEnemy => ({
	x: 4,
	y: 3,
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

describe("calculateEnemyDamagePerTurn", () => {
	it("is 0 for a held monster", () => {
		expect(calculateEnemyDamagePerTurn(arena(), seen({ held: true }))).toBe(0);
	});

	it("doubles for a hasted monster", () => {
		const normal = calculateEnemyDamagePerTurn(arena(), seen());
		expect(normal).toBeGreaterThan(0);
		expect(
			calculateEnemyDamagePerTurn(arena(), seen({ speed: "hasted" })),
		).toBe(normal * 2);
	});
});

describe("calculateEnemyMaxDamagePerTurn", () => {
	it("is the top roll of every attack — 8 for a hobgoblin's 1d8", () => {
		expect(calculateEnemyMaxDamagePerTurn(arena(), seen())).toBe(8);
	});
});

describe("an ice monster", () => {
	it("is always too risky to fight, though it deals no damage", () => {
		const ice = seen({ kind: "ice-monster" });
		expect(calculateEnemyDamagePerTurn(arena(), ice)).toBeGreaterThan(0);
		expect(isFightTooRisky(arena(), [ice])).toBe(true);
	});

	it("is harmless once cancelled", () => {
		const ice = seen({ kind: "ice-monster", cancelled: true });
		expect(isFightTooRisky(arena(), [ice])).toBe(false);
	});
});

describe("calculateTurnsToDefeat", () => {
	it("grows with the monster's estimated HP", () => {
		const few = calculateTurnsToDefeat(arena(), seen({ estimatedHp: 2 }));
		const many = calculateTurnsToDefeat(arena(), seen({ estimatedHp: 20 }));
		expect(many).toBeCloseTo(few * 10);
	});
});

describe("calculateExpectedFightDamage", () => {
	it("is 0 with no opponent", () => {
		expect(calculateExpectedFightDamage(arena(), [])).toBe(0);
	});
});

describe("isFightTooRisky", () => {
	it("is false against a weak monster at full HP", () => {
		const state = { ...arena(), playerHp: 12 };
		expect(
			isFightTooRisky(state, [seen({ kind: "bat", estimatedHp: 1 })]),
		).toBe(false);
	});

	it("is true once one turn of top rolls could kill", () => {
		const state = { ...arena(), playerHp: 8 };
		expect(isFightTooRisky(state, [seen({ estimatedHp: 1 })])).toBe(true);
	});
});

describe("findAwakeEnemiesWithinReach", () => {
	it("lists only the awake monsters next to the player", () => {
		const knowledge = {
			...buildInitialBotKnowledge(),
			enemies: [
				seen(),
				seen({ x: 4, y: 5, awake: false }),
				seen({ x: 4, y: 1 }),
			],
		};
		expect(findAwakeEnemiesWithinReach(arena(), knowledge)).toEqual([seen()]);
	});
});
