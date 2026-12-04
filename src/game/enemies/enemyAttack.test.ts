import { describe, expect, it } from "vitest";
import { at } from "../../indexing.ts";
import { seedToState } from "../../rng.ts";
import { buildDungeonGameState } from "../initialState.ts";
import type { Enemy } from "../state.ts";
import { type AttackTarget, deriveEnemyAttackResult } from "./enemyAttack.ts";

const state = buildDungeonGameState(80, 24, 3);
const baseEnemy = at(state.enemies, 0);
const enemyOf = (kind: Enemy["kind"], cancelled = false): Enemy => ({
	...baseEnemy,
	kind,
	cancelled,
});

/* spread seeds: small consecutive ones start nearly alike (see rng.ts) */
const SEEDS = Array.from({ length: 40 }, (_, index) => (index + 1) * 70000);

const targetWith = (seed: number, playerHp = 50): AttackTarget => ({
	playerHp,
	playerMaxHp: 50,
	playerStrength: state.playerStrength,
	playerLevel: state.playerLevel,
	playerExperience: state.playerExperience,
	inventory: state.inventory,
	rng: seedToState(seed),
});

describe("deriveEnemyAttackResult", () => {
	it("logs one hit with the damage taken, or one miss with none", () => {
		const outcomes = new Set<string>();
		for (const seed of SEEDS) {
			const result = deriveEnemyAttackResult(
				enemyOf("orc"),
				10,
				targetWith(seed),
			);
			const lost = 50 - result.target.playerHp;
			const [event] = result.events;
			outcomes.add(String(event?.type));
			expect(result.events).toHaveLength(1);
			expect(result.landed).toBe(lost > 0);
			expect(event).toEqual(
				result.landed
					? { type: "player-hit", payload: { by: "orc", damage: lost } }
					: { type: "enemy-attack-missed", payload: { by: "orc" } },
			);
		}
		expect(outcomes).toEqual(new Set(["player-hit", "enemy-attack-missed"]));
	});

	it("names the attacker as the target asks", () => {
		const result = deriveEnemyAttackResult(enemyOf("orc"), 10, {
			...targetWith(70000),
			attackerName: "something",
		});
		expect(result.events[0]?.payload).toMatchObject({ by: "something" });
	});

	it("ends with player-died when a hit takes the last HP", () => {
		const fatal = SEEDS.map((seed) =>
			deriveEnemyAttackResult(enemyOf("orc"), 10, targetWith(seed, 1)),
		).find((result) => result.landed);
		expect(fatal?.died).toBe(true);
		expect(fatal?.events.at(-1)).toEqual({
			type: "player-died",
			payload: { by: "orc" },
		});
	});

	it("rusts the worn armor on an aquator's hit, but not once it is cancelled", () => {
		const hits = SEEDS.map((seed) => targetWith(seed)).filter(
			(target) =>
				deriveEnemyAttackResult(enemyOf("aquator"), 10, target).landed,
		);
		expect(hits.length).toBeGreaterThan(0);
		for (const target of hits) {
			const rusting = deriveEnemyAttackResult(enemyOf("aquator"), 10, target);
			expect(rusting.events.map((event) => event.type)).toContain(
				"armor-rusted",
			);
			const cancelled = deriveEnemyAttackResult(
				enemyOf("aquator", true),
				10,
				target,
			);
			expect(cancelled.target.inventory).toBe(target.inventory);
			expect(cancelled.events).toHaveLength(1);
		}
	});
});
