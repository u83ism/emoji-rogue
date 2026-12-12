import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { Enemy, GameState } from "../../game/state.ts";
import { deriveSeenEnemies, type SeenEnemy } from "./enemySightings.ts";

const arena = (): GameState => buildArenaGameState(9, 9, 1);

const enemyAt = (x: number, y: number, extra: Partial<Enemy> = {}): Enemy => ({
	x,
	y,
	kind: "hobgoblin",
	hp: 3,
	maxHp: 8,
	awake: false,
	speed: "normal",
	held: false,
	carried: [],
	mean: false,
	gazeUsed: false,
	confused: false,
	cancelled: false,
	invisible: false,
	...extra,
});

const see = (
	state: GameState,
	previous: readonly SeenEnemy[] = [],
	newEvents: GameState["events"] = [],
): readonly SeenEnemy[] => deriveSeenEnemies(state, previous, newEvents);

describe("deriveSeenEnemies", () => {
	it("takes a monster in sight at its kind's average HP, not its real one", () => {
		const [seen] = see({ ...arena(), enemies: [enemyAt(6, 6)] });
		/* a hobgoblin is level 1: one d8, 4.5 on average */
		expect(seen?.estimatedHp).toBe(4.5);
		expect(seen?.awake).toBe(false);
	});

	it("leaves out an invisible monster and a disguised xeroc", () => {
		const state = {
			...arena(),
			enemies: [
				enemyAt(6, 6, { kind: "phantom", invisible: true }),
				enemyAt(2, 2, { kind: "xeroc", disguise: "potion" }),
			],
		};
		expect(see(state)).toEqual([]);
	});

	it("marks a monster that moved as awake", () => {
		const first = see({ ...arena(), enemies: [enemyAt(6, 6)] });
		const [moved] = see({ ...arena(), enemies: [enemyAt(5, 6)] }, first);
		expect(moved?.awake).toBe(true);
		expect(moved?.stillTurns).toBe(0);
	});

	it("counts the turns a monster stands still", () => {
		const first = see({ ...arena(), enemies: [enemyAt(6, 6)] });
		const [still] = see({ ...arena(), enemies: [enemyAt(6, 6)] }, first);
		expect(still?.stillTurns).toBe(1);
		expect(still?.awake).toBe(false);
	});

	it("follows a monster by place while hallucinating, as its look keeps changing", () => {
		const state = {
			...arena(),
			hallucinatingTurnsRemaining: 50,
			enemies: [enemyAt(6, 6)],
		};
		const first = see(state);
		const [later] = see(
			{ ...state, turnsOnCurrentFloor: state.turnsOnCurrentFloor + 1 },
			first.map((sighting) => ({ ...sighting, awake: true })),
		);
		expect(later?.awake).toBe(true);
	});

	it("subtracts the damage the log reports and marks the target awake", () => {
		const state = { ...arena(), enemies: [enemyAt(5, 5)] };
		const first = see(state);
		const [hit] = see(state, first, [
			{ type: "enemy-hit", payload: { target: "hobgoblin", damage: 3 } },
		]);
		expect(hit?.damageTaken).toBe(3);
		expect(hit?.estimatedHp).toBe(1.5);
		expect(hit?.awake).toBe(true);
	});
});
