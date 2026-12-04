import { describe, expect, it } from "vitest";
import { toRngState } from "../../../rng.ts";
import { buildArenaGameState } from "../../initialState.ts";
import type { GameState } from "../../state.ts";
import type { EnemyTurnProgress } from "../turn/enemyTurnTypes.ts";
import { BOLT_LENGTH, deriveFlameFlightProgress } from "./dragonFlameFlight.ts";

/* a 20x5 arena — one lit room, no monsters — the player at (4,2) */
const state: GameState = {
	...buildArenaGameState(20, 5, 1),
	player: { x: 4, y: 2 },
	enemies: [],
};

const progressWith = (seed: number): EnemyTurnProgress => ({
	rng: toRngState(seed),
	playerHp: 100,
	playerMaxHp: 100,
	playerStrength: state.playerStrength,
	playerLevel: state.playerLevel,
	playerExperience: state.playerExperience,
	playerConfusedTurnsRemaining: 0,
	playerRunFlag: true,
	playerParalyzedTurnsRemaining: 0,
	flytrapHoldDamage: 0,
	playerAttacked: true,
	goldCollected: state.goldCollected,
	inventory: [],
	events: [],
	died: false,
	flameStrikes: [],
});

const SEEDS = Array.from({ length: 100 }, (_, index) => (index + 1) * 70000);

describe("deriveFlameFlightProgress", () => {
	it("burns the player for 6d6 or is dodged, from a breath aimed at them", () => {
		let flamed = 0;
		let dodged = 0;
		for (const seed of SEEDS) {
			const flown = deriveFlameFlightProgress(
				state,
				{ x: 9, y: 2 },
				[-1, 0],
				progressWith(seed),
			);
			const types = flown.events.map((event) => event.type);
			if (types.includes("player-flamed")) {
				flamed++;
				const lost = 100 - flown.playerHp;
				expect(lost).toBeGreaterThanOrEqual(6);
				expect(lost).toBeLessThanOrEqual(36);
				expect(flown.events).toContainEqual({
					type: "player-flamed",
					payload: { damage: lost },
				});
			} else {
				dodged++;
				expect(types).toContain("flame-dodged");
				expect(flown.playerHp).toBe(100);
			}
		}
		/* a level 1 player saves against magic one time in five */
		expect(flamed).toBeGreaterThan(dodged);
		expect(dodged).toBeGreaterThan(0);
	});

	it("stops after BOLT_LENGTH tiles, short of a player farther away", () => {
		const progress = progressWith(1);
		const from = { x: state.player.x + BOLT_LENGTH + 2, y: 2 };
		expect(deriveFlameFlightProgress(state, from, [-1, 0], progress)).toEqual(
			progress,
		);
	});

	it("kills a player it burns down to 0 HP", () => {
		const burned = SEEDS.map((seed) =>
			deriveFlameFlightProgress(state, { x: 9, y: 2 }, [-1, 0], {
				...progressWith(seed),
				playerHp: 1,
			}),
		).find((flown) => flown.playerHp <= 0);
		expect(burned?.died).toBe(true);
		expect(burned?.events.at(-1)).toEqual({
			type: "player-died",
			payload: { by: "dragon" },
		});
	});
});
