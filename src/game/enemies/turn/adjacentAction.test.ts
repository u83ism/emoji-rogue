import { describe, expect, it } from "vitest";
import { at } from "../../../indexing.ts";
import { toRngState } from "../../../rng.ts";
import { buildDungeonGameState } from "../../initialState.ts";
import type { Enemy, GameState } from "../../state.ts";
import { deriveAdjacentActionResult } from "./adjacentAction.ts";
import type { EnemyActor, EnemyTurnProgress } from "./enemyTurnTypes.ts";

const state: GameState = {
	...buildDungeonGameState(80, 24, 3),
	goldCollected: 500,
};
/* spread seeds: small consecutive ones start nearly alike (see rng.ts) */
const SEEDS = Array.from({ length: 40 }, (_, index) => (index + 1) * 70000);

const progressWith = (seed: number): EnemyTurnProgress => ({
	rng: toRngState(seed),
	playerHp: 50,
	playerMaxHp: 50,
	playerStrength: state.playerStrength,
	playerLevel: state.playerLevel,
	playerExperience: state.playerExperience,
	playerConfusedTurnsRemaining: 0,
	playerRunFlag: true,
	playerParalyzedTurnsRemaining: 0,
	flytrapHoldDamage: 0,
	playerAttacked: false,
	goldCollected: state.goldCollected,
	inventory: state.inventory,
	events: [],
	died: false,
	flameStrikes: [],
});

const enemyOf = (kind: Enemy["kind"], cancelled = false): Enemy => ({
	...at(state.enemies, 0),
	x: state.player.x + 1,
	y: state.player.y,
	kind,
	cancelled,
	awake: true,
});
const actorOf = (enemy: Enemy): EnemyActor => ({
	position: { x: enemy.x, y: enemy.y },
	hp: 10,
	fled: false,
	confused: false,
});
const actAs = (kind: Enemy["kind"], seed: number, cancelled = false) => {
	const enemy = enemyOf(kind, cancelled);
	return deriveAdjacentActionResult(
		state,
		enemy,
		actorOf(enemy),
		progressWith(seed),
	);
};

describe("deriveAdjacentActionResult", () => {
	it("always counts as attacking the player, hit or miss", () => {
		for (const seed of SEEDS.slice(0, 5)) {
			expect(actAs("orc", seed).progress.playerAttacked).toBe(true);
		}
	});

	it("lets a flytrap start its hold with a bite", () => {
		const holds = SEEDS.map((seed) => actAs("venus-flytrap", seed).progress);
		expect(holds.some((progress) => progress.flytrapHoldDamage > 0)).toBe(true);
	});

	it("freezes on an ice monster's hit and takes the run flag away", () => {
		const frozen = SEEDS.map(
			(seed) => actAs("ice-monster", seed).progress,
		).find((progress) => progress.playerParalyzedTurnsRemaining > 0);
		expect(frozen?.playerRunFlag).toBe(false);
		expect(frozen?.playerHp).toBe(50);
	});

	it("never freezes nor logs a hit or miss for a cancelled ice monster, as original Rogue prints none for 'I'", () => {
		for (const seed of SEEDS) {
			const { progress } = actAs("ice-monster", seed, true);
			expect(progress.playerParalyzedTurnsRemaining).toBe(0);
			expect(progress.playerHp).toBe(50);
			expect(
				progress.events.filter(
					(event) =>
						event.type === "player-hit" || event.type === "enemy-attack-missed",
				),
			).toEqual([]);
		}
	});

	it("lets a thief that lands a hit steal gold and vanish, but not a cancelled one", () => {
		const fled = SEEDS.map((seed) => actAs("thief", seed)).filter(
			(result) => result.actor.fled,
		);
		expect(fled.length).toBeGreaterThan(0);
		for (const result of fled) {
			expect(result.progress.goldCollected).toBeLessThan(state.goldCollected);
		}
		for (const seed of SEEDS) {
			expect(actAs("thief", seed, true).actor.fled).toBe(false);
		}
	});
});
