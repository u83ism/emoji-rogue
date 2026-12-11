import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../game/initialState.ts";
import type { Action, Enemy, GameState, Item } from "../game/state.ts";
import { buildInitialBotMemory } from "./memory.ts";
import { decideAction, STAGNATION_QUIT_TURNS } from "./policy.ts";
import { SEARCHES_PER_SPOT } from "./searchSpots.ts";

const baseState = (): GameState => buildArenaGameState(9, 9, 1);

const enemyAt = (x: number, y: number): Enemy => ({
	x,
	y,
	kind: "zombie",
	hp: 2,
	maxHp: 2,
	awake: true,
	speed: "normal" as const,
	held: false,
	carried: [],
	mean: false,
	gazeUsed: false,
	confused: false,
	cancelled: false,
	invisible: false,
});

const weaponAt = (x: number, y: number): Item => ({
	x,
	y,
	kind: "weapon",
	identity: {
		itemId: 99,
		cursed: false,
		weaponKind: "long-sword" as const,
		hitBonus: 1,
		damageBonus: 1,
		quantity: 1,
	},
});

describe("decideAction", () => {
	it("waits while paralyzed instead of doing anything else", () => {
		const state = {
			...baseState(),
			paralyzedTurnsRemaining: 2,
			inventory: [{ itemId: 1, kind: "heal-potion" as const }],
			playerHp: 1,
		};
		const { action } = decideAction(state, buildInitialBotMemory());
		expect(action).toEqual({ type: "wait" });
	});

	it("uses a beneficial held item before moving", () => {
		const state = {
			...baseState(),
			playerHp: 1,
			inventory: [{ itemId: 1, kind: "heal-potion" as const }],
			identifiedItemKinds: ["heal-potion" as const],
		};
		const { action } = decideAction(state, buildInitialBotMemory());
		expect(action).toEqual({
			type: "use-item",
			payload: { itemId: 1 },
		});
	});

	it("attacks an adjacent enemy before continuing toward the goal", () => {
		const state = {
			...baseState(),
			items: [weaponAt(8, 8)],
			enemies: [{ ...enemyAt(4, 3), kind: "bat" as const }],
		};
		const { action } = decideAction(state, buildInitialBotMemory());
		expect(action).toEqual({ type: "move", payload: { direction: "north" } });
	});

	it("moves toward the nearest loot when nothing more urgent is going on", () => {
		const state = {
			...baseState(),
			items: [weaponAt(4, 2)],
		};
		const { action, memory } = decideAction(state, buildInitialBotMemory());
		expect(action).toEqual({ type: "move", payload: { direction: "north" } });
		expect(memory.goal).toEqual({ kind: "loot", x: 4, y: 2 });
	});

	it("gives up the run once stagnant for too many turns", () => {
		/* Wall off every neighbor of the player's tile so no move is ever
		 * possible — the goal (the staircase) is permanently unreachable, so
		 * nothing about the run can change turn after turn. */
		const arena = baseState();
		const isolatedTerrain = arena.terrain.map((column) => [...column]);
		const trapped = isolatedTerrain[arena.player.x];
		if (trapped === undefined) {
			throw new Error("unreachable: player.x is within terrain bounds");
		}
		trapped[arena.player.y - 1] = 1;
		trapped[arena.player.y + 1] = 1;
		const westColumn = isolatedTerrain[arena.player.x - 1];
		const eastColumn = isolatedTerrain[arena.player.x + 1];
		if (westColumn === undefined || eastColumn === undefined) {
			throw new Error("unreachable: player is not on the arena's edge");
		}
		westColumn[arena.player.y] = 1;
		eastColumn[arena.player.y] = 1;
		const state = { ...arena, terrain: isolatedTerrain };

		let memory = buildInitialBotMemory();
		let action: Action | undefined;
		/* the first searches out of the cell still count as progress (memory.ts) */
		for (
			let turn = 0;
			turn < STAGNATION_QUIT_TURNS + SEARCHES_PER_SPOT * 3 + 1;
			turn++
		) {
			({ action, memory } = decideAction(state, memory));
		}
		expect(action).toEqual({ type: "quit" });
	});

	it("does not use a disabled item kind even if it would otherwise be used first", () => {
		const state = {
			...baseState(),
			items: [weaponAt(4, 2)],
			playerHp: 1,
			inventory: [{ itemId: 1, kind: "heal-potion" as const }],
			identifiedItemKinds: ["heal-potion" as const],
		};
		const { action } = decideAction(
			state,
			buildInitialBotMemory(),
			new Set(["heal-potion"]),
		);
		/* not the potion — with nothing awake nearby, the wounded bot rests (by searching) instead */
		expect(action).toEqual({ type: "search" });
	});

	it("rests while wounded and unthreatened, then goes back to its goal once healed", () => {
		const wounded = {
			...baseState(),
			items: [weaponAt(4, 2)],
			playerHp: 1,
		};
		expect(decideAction(wounded, buildInitialBotMemory()).action).toEqual({
			type: "search",
		});
		const healed = { ...wounded, playerHp: wounded.playerMaxHp };
		expect(decideAction(healed, buildInitialBotMemory()).action).toEqual({
			type: "move",
			payload: { direction: "north" },
		});
	});

	it("paces the floor it has seen while blind, not making for its goal", () => {
		const state = {
			...baseState(),
			items: [weaponAt(4, 2)],
			blindTurnsRemaining: 30,
		};
		const { action, memory } = decideAction(state, buildInitialBotMemory());
		expect(action.type).toBe("move");
		expect(memory.blindDirection).toBeDefined();
	});

	it("keeps pacing the same way while blind", () => {
		const state = { ...baseState(), blindTurnsRemaining: 30 };
		const memory = {
			...buildInitialBotMemory(),
			blindDirection: "west" as const,
		};
		expect(decideAction(state, memory).action).toEqual({
			type: "move",
			payload: { direction: "west" },
		});
	});

	it("keeps pursuing the same committed goal across turns instead of re-choosing it", () => {
		const state = {
			...baseState(),
			items: [weaponAt(4, 1)],
		};
		const first = decideAction(state, buildInitialBotMemory());
		const second = decideAction(state, first.memory);
		expect(second.memory.goal).toEqual({ kind: "loot", x: 4, y: 1 });
		expect(second.action).toEqual({
			type: "move",
			payload: { direction: "north" },
		});
	});
});
