import { describe, expect, it } from "vitest";
import { at } from "../../../indexing.ts";
import { toRngState } from "../../../rng.ts";
import { buildDungeonGameState } from "../../initialState.ts";
import type { Enemy, GameState } from "../../state.ts";
import { deriveEnemyActionResult } from "./action.ts";
import type { EnemyActor, EnemyTurnProgress } from "./enemyTurnTypes.ts";

const state = buildDungeonGameState(80, 24, 3);
/* spread seeds: small consecutive ones start nearly alike (see rng.ts) */
const SEEDS = Array.from({ length: 40 }, (_, index) => (index + 1) * 70000);
const NOBODY_ELSE: ReadonlySet<string> = new Set();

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
	goldCollected: 0,
	inventory: state.inventory,
	events: [],
	died: false,
	flameStrikes: [],
});

/** An awake orc beside the player (or wherever `place` says). */
const { goal: _noGoal, ...goalless } = at(state.enemies, 0);
const orcAt = (place: { x: number; y: number }): Enemy => ({
	...goalless,
	...place,
	kind: "orc",
	awake: true,
	cancelled: false,
});
const beside = { x: state.player.x + 1, y: state.player.y };
const actorAt = (
	place: { x: number; y: number },
	confused = false,
): EnemyActor => ({
	position: place,
	hp: 10,
	fled: false,
	confused,
});

const act = (
	enemy: Enemy,
	actor: EnemyActor,
	seed: number,
	game: GameState = state,
) =>
	deriveEnemyActionResult(game, enemy, actor, progressWith(seed), NOBODY_ELSE);

describe("deriveEnemyActionResult", () => {
	it("attacks in place when next to the player", () => {
		const result = act(orcAt(beside), actorAt(beside), SEEDS[0] ?? 1);
		expect(result.actor.position).toEqual(beside);
		expect(result.progress.playerAttacked).toBe(true);
	});

	it("does not attack a player standing on a scare monster scroll", () => {
		const scared: GameState = {
			...state,
			items: [
				...state.items,
				{ ...state.player, kind: "scare-monster-scroll", pickedUp: false },
			],
		};
		for (const seed of SEEDS.slice(0, 5)) {
			expect(
				act(orcAt(beside), actorAt(beside), seed, scared).progress
					.playerAttacked,
			).toBe(false);
		}
	});

	it("stays put, without consuming rng, once standing on its goal", () => {
		const enemy = { ...orcAt(beside), goal: beside };
		const progress = progressWith(1);
		const result = deriveEnemyActionResult(
			state,
			enemy,
			actorAt(beside),
			progress,
			NOBODY_ELSE,
		);
		expect(result).toEqual({ actor: actorAt(beside), progress });
	});

	it("mostly stumbles at random while confused instead of attacking", () => {
		const results = SEEDS.map((seed) =>
			act(orcAt(beside), actorAt(beside, true), seed),
		);
		const stumbles = results.filter(
			(result) => !result.progress.playerAttacked,
		);
		expect(stumbles.length).toBeGreaterThan(results.length / 2);
		expect(results.some((result) => result.progress.playerAttacked)).toBe(true);
	});
});
