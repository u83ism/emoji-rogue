import { describe, expect, it } from "vitest";
import { at } from "../indexing.ts";
import { createRng, stepUniform } from "../rng.ts";
import { AMULET_FLOOR, PLAYER_MAX_HP, PLAYER_START_FOOD } from "./balance.ts";
import { buildFrameGrid } from "./emoji/frame.ts";
import { buildArenaGameState, buildDungeonGameState } from "./initialState.ts";
import { deriveNextTurnState } from "./nextTurnState.ts";
import type { Action, Direction, Enemy, GameState, HeldItem } from "./state.ts";

/** Fixture enemy HP — more than any one player hit in these tests removes. */
const TEST_ENEMY_HP = 30;
/** A player level whose to-hit chance is 100% against every kind — the player's swing lands without hunting for a seed. */
const SURE_HIT_LEVEL = 30;
/** Worn by the player, an armor class this bad makes every enemy attack land. */
const EXPOSING_ARMOR: HeldItem = {
	itemId: 99,
	kind: "armor",
	equipped: true,
	cursed: false,
	armorKind: "ring-mail" as const,
	defenseBonus: -20,
	rustProtected: false,
};

const move = (direction: Direction): Action => ({
	type: "move",
	payload: { direction },
});

const zombie = (x: number, y: number): Enemy => ({
	x,
	y,
	kind: "zombie",
	hp: TEST_ENEMY_HP,
	maxHp: TEST_ENEMY_HP,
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

/**
 * The seed-12345 dungeon with the player moved to its first room's top-left
 * corner — so the tile east of them is that room's floor — and the floor's
 * enemies and things cleared, for tests that step east onto something they
 * place. (The player starts on a random tile of a random room, as in
 * original Rogue, so the generated start can be against a wall.)
 */
const buildOpenDungeonStart = () => {
	const built = buildDungeonGameState(40, 20, 12345);
	const room = built.rooms[0];
	if (room === undefined) {
		throw new Error("the seed-12345 dungeon has rooms");
	}
	return {
		...built,
		player: { x: room.x1, y: room.y1 },
		enemies: [],
		items: [],
		goldPiles: [],
		traps: [],
	};
};

describe("deriveNextTurnState", () => {
	it("moves the player onto an adjacent floor tile", () => {
		const state = buildArenaGameState(5, 5, 1);
		expect(deriveNextTurnState(state, move("north")).player).toEqual({
			x: 2,
			y: 1,
		});
		expect(deriveNextTurnState(state, move("south")).player).toEqual({
			x: 2,
			y: 3,
		});
		expect(deriveNextTurnState(state, move("west")).player).toEqual({
			x: 1,
			y: 2,
		});
		expect(deriveNextTurnState(state, move("east")).player).toEqual({
			x: 3,
			y: 2,
		});
	});

	it("returns the state unchanged (same reference) on a blocked move", () => {
		const cramped = buildArenaGameState(3, 3, 1);
		for (const direction of ["north", "south", "west", "east"] as const) {
			expect(deriveNextTurnState(cramped, move(direction))).toBe(cramped);
		}
	});

	it("moving into an enemy is a bump attack: damage, no movement, turn spent", () => {
		const state = {
			...buildArenaGameState(5, 5, 2),
			playerLevel: SURE_HIT_LEVEL,
			inventory: [EXPOSING_ARMOR],
			enemies: [zombie(3, 2)],
		};
		const next = deriveNextTurnState(state, move("east"));
		expect(next.player).toEqual(state.player);
		expect(next.enemies[0]?.hp).toBeLessThan(TEST_ENEMY_HP);
		/* the turn was spent, so the surviving adjacent enemy hits back */
		expect(next.playerHp).toBeLessThan(state.playerHp);
		expect(next.events.map((event) => event.type)).toEqual([
			"enemy-hit",
			"player-hit",
		]);
	});

	it("a killing blow removes the enemy", () => {
		const state = {
			...buildArenaGameState(5, 5, 1),
			playerLevel: SURE_HIT_LEVEL,
			enemies: [{ ...zombie(3, 2), hp: 1 }],
		};
		const next = deriveNextTurnState(state, move("east"));
		expect(next.enemies).toEqual([]);
		expect(next.playerHp).toBe(state.playerHp);
		expect(next.events.map((event) => event.type)).toEqual([
			"enemy-hit",
			"enemy-defeated",
		]);
		expect(next.playerExperience).toBeGreaterThan(state.playerExperience);
	});

	it("ignores moves once the run is over", () => {
		const state = buildArenaGameState(5, 5, 1);
		const dead = { ...state, status: "dead" as const };
		expect(deriveNextTurnState(dead, move("east"))).toBe(dead);
		expect(deriveNextTurnState(dead, { type: "wait" })).toBe(dead);
	});

	it("waiting passes the turn to the enemies (no cornered soft-lock)", () => {
		/* 9x3 arena: player (4,1) with an adjacent enemy — waiting must let
		 * the enemy act instead of freezing time forever. EXPOSING_ARMOR
		 * makes every one of its attacks land. */
		const state = {
			...buildArenaGameState(9, 3, 1),
			inventory: [EXPOSING_ARMOR],
			enemies: [zombie(5, 1)],
		};
		const next = deriveNextTurnState(state, { type: "wait" });
		expect(next.player).toEqual(state.player);
		expect(next.playerHp).toBeLessThan(state.playerHp);

		/* waiting next to a persistently-attacking enemy long enough always ends the run eventually */
		let current: GameState = state;
		for (let i = 0; i < PLAYER_MAX_HP * 3; i++) {
			current = deriveNextTurnState(current, { type: "wait" });
		}
		expect(current.status).toBe("dead");
		expect(current.playerHp).toBe(0);
	});

	it("expands the explored grid as the player moves", () => {
		/* a 30x5 corridor (no room): the player at (15,2) sees only the tiles around */
		const arena = buildArenaGameState(30, 5, 1);
		const state = {
			...arena,
			rooms: [],
			explored: arena.explored.map((column) => column.map(() => false)),
		};
		expect(state.explored[17]?.[2]).toBe(false); /* two tiles away: unseen */

		const moved = deriveNextTurnState(state, move("east")); /* player (16,2) */
		expect(moved.explored[17]?.[2]).toBe(true); /* now next to the player */
		expect(moved.explored[15]?.[2]).toBe(true); /* old cells stay explored */
	});

	it("does not mutate the input state", () => {
		const state = buildArenaGameState(5, 5, 1);
		const snapshot = structuredClone(state);
		deriveNextTurnState(state, move("east"));
		deriveNextTurnState(state, { type: "quit" });
		expect(state).toEqual(snapshot);
	});

	it("keeps its invariants through fuzzed runs on real dungeons", () => {
		const actions: readonly Action[] = [
			move("north"),
			move("south"),
			move("west"),
			move("east"),
			{ type: "wait" },
		];
		for (let seed = 1; seed <= 5; seed++) {
			let state = buildDungeonGameState(40, 20, seed);
			const actionPicker = createRng(seed + 100);
			for (let turn = 0; turn < 300 && state.status === "playing"; turn++) {
				const picked = at(
					actions,
					actionPicker.getUniformInt(0, actions.length - 1),
				);
				state = deriveNextTurnState(state, picked);

				expect(state.terrain[state.player.x]?.[state.player.y]).toBe(0);
				expect(state.playerHp).toBeGreaterThanOrEqual(0);
				expect(state.playerHp).toBeLessThanOrEqual(PLAYER_MAX_HP);
				for (const enemy of state.enemies) {
					/* an enemy must never share the player's tile */
					expect(enemy.x === state.player.x && enemy.y === state.player.y).toBe(
						false,
					);
					expect(enemy.hp).toBeGreaterThan(0);
				}
				/* rendering the frame must never throw or change shape */
				const grid = buildFrameGrid(state);
				expect(grid.length).toBe(state.height);
			}
		}
	});

	it("detectMonstersTurnsRemaining reaches 0 and fires detect-monsters-faded", () => {
		let current: GameState = {
			...buildArenaGameState(9, 9, 1),
			detectMonstersTurnsRemaining: 1,
		};
		current = deriveNextTurnState(current, { type: "wait" });
		expect(current.detectMonstersTurnsRemaining).toBe(0);
		expect(
			current.events.some((event) => event.type === "detect-monsters-faded"),
		).toBe(true);
	});

	it("increments turnsOnCurrentFloor by one on a turn-consuming action", () => {
		const state = buildArenaGameState(9, 9, 1);
		const next = deriveNextTurnState(state, { type: "wait" });
		expect(next.turnsOnCurrentFloor).toBe(state.turnsOnCurrentFloor + 1);
	});

	it("paralyzedTurnsRemaining reaches 0 and fires paralysis-faded", () => {
		let current: GameState = {
			...buildArenaGameState(9, 9, 1),
			paralyzedTurnsRemaining: 1,
		};
		current = deriveNextTurnState(current, { type: "wait" });
		expect(current.paralyzedTurnsRemaining).toBe(0);
		expect(
			current.events.some((event) => event.type === "paralysis-faded"),
		).toBe(true);
	});

	it("a paralyzed player cannot move — the position is unchanged but the turn still passes", () => {
		const state: GameState = {
			...buildArenaGameState(9, 9, 1),
			paralyzedTurnsRemaining: 3,
		};
		const next = deriveNextTurnState(state, move("east"));
		expect(next.player).toEqual(state.player);
		expect(next.paralyzedTurnsRemaining).toBe(2);
		expect(next.playerFood).toBe(state.playerFood - 1); /* a turn passed */
	});

	it("a paralyzed player cannot use an item — inventory is untouched but the turn still passes", () => {
		const state = {
			...buildArenaGameState(9, 9, 1),
			paralyzedTurnsRemaining: 3,
			inventory: [{ itemId: 1, kind: "heal-potion" } as const],
		};
		const next = deriveNextTurnState(state, {
			type: "use-item",
			payload: { itemId: 1 },
		});
		expect(next.inventory).toEqual(state.inventory);
		expect(next.paralyzedTurnsRemaining).toBe(2);
		expect(next.playerFood).toBe(state.playerFood - 1); /* a turn passed */
	});

	it("a paralyzed player cannot drop an item — inventory is untouched but the turn still passes", () => {
		const state = {
			...buildArenaGameState(9, 9, 1),
			paralyzedTurnsRemaining: 3,
			inventory: [{ itemId: 1, kind: "heal-potion" } as const],
		};
		const next = deriveNextTurnState(state, {
			type: "drop-item",
			payload: { itemId: 1 },
		});
		expect(next.inventory).toEqual(state.inventory);
		expect(next.paralyzedTurnsRemaining).toBe(2);
		expect(next.playerFood).toBe(state.playerFood - 1); /* a turn passed */
	});

	it("dropping a held item moves it from inventory onto the player's tile and spends a turn", () => {
		const state = {
			...buildArenaGameState(9, 9, 1),
			inventory: [{ itemId: 1, kind: "heal-potion" } as const],
		};
		const next = deriveNextTurnState(state, {
			type: "drop-item",
			payload: { itemId: 1 },
		});
		expect(next.inventory).toEqual([]);
		expect(next.items).toEqual([
			{ x: state.player.x, y: state.player.y, kind: "heal-potion" },
		]);
		expect(next.playerFood).toBe(state.playerFood - 1); /* a turn passed */
	});

	it("dropping an itemId not held spends no turn", () => {
		const state = { ...buildArenaGameState(9, 9, 1), inventory: [] };
		const next = deriveNextTurnState(state, {
			type: "drop-item",
			payload: { itemId: 1 },
		});
		expect(next).toBe(state);
	});

	it("enemies still act while the player is paralyzed", () => {
		const state = {
			...buildArenaGameState(9, 3, 1),
			paralyzedTurnsRemaining: 3,
			inventory: [EXPOSING_ARMOR],
			enemies: [zombie(5, 1)],
		};
		const next = deriveNextTurnState(state, move("east"));
		expect(next.playerHp).toBeLessThan(state.playerHp);
	});

	it("steps diagonally, but not across a corner (original Rogue's diag_ok())", () => {
		const state = buildArenaGameState(9, 9, 1); /* the player at (4,4) */
		expect(deriveNextTurnState(state, move("northeast")).player).toEqual({
			x: 5,
			y: 3,
		});
		const terrain = state.terrain.map((column, x) =>
			column.map((tile, y) => (x === 5 && y === 4 ? 1 : tile)),
		);
		const cornered = { ...state, terrain };
		expect(deriveNextTurnState(cornered, move("northeast"))).toBe(cornered);
	});

	it("moving while confused mostly goes a random way instead (original Rogue's rnd(5) != 0)", () => {
		const base: GameState = {
			...buildArenaGameState(9, 9, 1),
			confusedTurnsRemaining: 5,
		};
		const east = { x: base.player.x + 1, y: base.player.y };
		let rng = base.rng;
		let elsewhere = 0;
		for (let i = 0; i < 100; i++) {
			const next = deriveNextTurnState({ ...base, rng }, move("east"));
			if (next.player.x !== east.x || next.player.y !== east.y) {
				elsewhere++;
			}
			rng = stepUniform(rng).state;
		}
		/* four in five roll a random tile, which is east only one time in nine */
		expect(elsewhere).toBeGreaterThan(55);
		expect(elsewhere).toBeLessThan(90);
	});

	it("a confused stumble that goes nowhere spends no turn, but uses up the rolls", () => {
		/* in a 3x3 arena every tile around the player is wall */
		const base: GameState = {
			...buildArenaGameState(3, 3, 1),
			confusedTurnsRemaining: 5,
		};
		let rng = base.rng;
		for (let i = 0; i < 20; i++) {
			const next = deriveNextTurnState({ ...base, rng }, move("east"));
			expect(next.player).toEqual(base.player);
			expect(next.confusedTurnsRemaining).toBe(5); /* no turn passed */
			expect(next.rng).not.toEqual(base.rng);
			rng = stepUniform(rng).state;
		}
	});

	it("confusedTurnsRemaining reaches 0 and fires confusion-faded", () => {
		let current: GameState = {
			...buildArenaGameState(9, 9, 1),
			confusedTurnsRemaining: 1,
		};
		current = deriveNextTurnState(current, { type: "wait" });
		expect(current.confusedTurnsRemaining).toBe(0);
		expect(
			current.events.some((event) => event.type === "confusion-faded"),
		).toBe(true);
	});

	it("blindTurnsRemaining reaches 0 and fires blindness-faded", () => {
		let current: GameState = {
			...buildArenaGameState(9, 9, 1),
			blindTurnsRemaining: 1,
		};
		current = deriveNextTurnState(current, { type: "wait" });
		expect(current.blindTurnsRemaining).toBe(0);
		expect(
			current.events.some((event) => event.type === "blindness-faded"),
		).toBe(true);
	});

	it("shrinks explored-tile growth while blind (reduced view radius)", () => {
		/* buildArenaGameState pre-explores everything reachable at full radius,
		 * so blank the explored grid first to isolate this one move's growth.
		 * Exploration only re-derives on move, not on wait. */
		const base = buildArenaGameState(15, 15, 1);
		const blankExplored = base.explored.map((column) =>
			column.map(() => false),
		);

		const sighted = deriveNextTurnState(
			{ ...base, explored: blankExplored },
			move("east"),
		);
		const blinded = deriveNextTurnState(
			{ ...base, explored: blankExplored, blindTurnsRemaining: 5 },
			move("east"),
		);

		const countExplored = (state: GameState): number =>
			state.explored.reduce(
				(total, column) => total + column.filter(Boolean).length,
				0,
			);
		expect(countExplored(blinded)).toBeLessThan(countExplored(sighted));
	});

	it("every turn-consuming action ticks hunger down by one", () => {
		const waited = deriveNextTurnState(buildArenaGameState(9, 3, 1), {
			type: "wait",
		});
		expect(waited.playerFood).toBe(PLAYER_START_FOOD - 1);

		const moved = deriveNextTurnState(
			buildArenaGameState(9, 3, 1),
			move("east"),
		);
		expect(moved.playerFood).toBe(PLAYER_START_FOOD - 1);

		const usedItem = deriveNextTurnState(
			{
				...buildArenaGameState(9, 3, 1),
				inventory: [{ itemId: 1, kind: "heal-potion" } as const],
			},
			{ type: "use-item", payload: { itemId: 1 } },
		);
		expect(usedItem.playerFood).toBe(PLAYER_START_FOOD - 1);
	});

	it("moving onto the staircase only moves — the stairs need > to take", () => {
		/* teleport the stairs right next to the player (room centers always
		 * have floor neighbors), then step east onto them */
		const start = buildOpenDungeonStart();
		const state = {
			...start,
			stairs: { x: start.player.x + 1, y: start.player.y },
		};
		const next = deriveNextTurnState(state, move("east"));
		expect(next.floor).toBe(1);
		expect(next.player).toEqual(state.stairs);
	});

	it("> on the staircase descends to the next floor", () => {
		const start = buildDungeonGameState(40, 20, 12345);
		const state = { ...start, playerHp: 4, stairs: start.player };
		const next = deriveNextTurnState(state, { type: "descend" });
		expect(next.floor).toBe(2);
		expect(next.playerHp).toBe(4); /* the new floor's enemies wait a turn */
		expect(next.events).toEqual([
			{ type: "floor-descended", payload: { floor: 2 } },
		]);
		expect(next.terrain).not.toEqual(state.terrain);
	});

	it("> or < off the staircase, or while levitating, only logs why and spends no turn", () => {
		const start = buildDungeonGameState(40, 20, 12345);
		const offStairs = {
			...start,
			stairs: { x: start.player.x + 1, y: start.player.y },
		};
		const down = deriveNextTurnState(offStairs, { type: "descend" });
		expect(down.floor).toBe(1);
		expect(down.playerFood).toBe(offStairs.playerFood);
		expect(down.events).toEqual([
			{
				type: "stairs-refused",
				payload: { direction: "down", reason: "no-stairs" },
			},
		]);
		const floating = deriveNextTurnState(
			{ ...start, stairs: start.player, levitationTurnsRemaining: 5 },
			{ type: "descend" },
		);
		expect(floating.floor).toBe(1);
		expect(floating.events.at(-1)).toEqual({
			type: "stairs-refused",
			payload: { direction: "down", reason: "levitating" },
		});
	});

	it("< on the staircase without the amulet is magically blocked", () => {
		const start = buildDungeonGameState(40, 20, 12345);
		const state = { ...start, floor: 5, stairs: start.player };
		const next = deriveNextTurnState(state, { type: "ascend" });
		expect(next.floor).toBe(5);
		expect(next.events).toEqual([
			{
				type: "stairs-refused",
				payload: { direction: "up", reason: "magically-blocked" },
			},
		]);
	});

	it("< on the staircase with the amulet climbs one floor", () => {
		const start = buildDungeonGameState(40, 20, 12345);
		const state = {
			...start,
			floor: 5,
			deepestFloor: 26,
			hasAmulet: true,
			stairs: start.player,
		};
		const next = deriveNextTurnState(state, { type: "ascend" });
		expect(next.floor).toBe(4);
		expect(next.events).toEqual([
			{ type: "floor-ascended", payload: { floor: 4 } },
		]);
	});

	it("descending onto AMULET_FLOOR or below puts the amulet there until it is carried", () => {
		const start = buildDungeonGameState(40, 20, 12345);
		for (const floor of [AMULET_FLOOR - 1, AMULET_FLOOR + 3]) {
			const next = deriveNextTurnState(
				{ ...start, floor, stairs: start.player },
				{ type: "descend" },
			);
			expect(next.status).toBe("playing");
			expect(next.floor).toBe(floor + 1);
			expect(next.amulet).not.toBeUndefined();
		}
		const carrying = deriveNextTurnState(
			{
				...start,
				floor: AMULET_FLOOR + 3,
				hasAmulet: true,
				stairs: start.player,
			},
			{ type: "descend" },
		);
		expect(carrying.floor).toBe(
			AMULET_FLOOR + 4,
		); /* no bottom, amulet or not */
		expect(carrying.amulet).toBeUndefined();
	});

	it("falling through a trapdoor onto AMULET_FLOOR also gets the amulet", () => {
		const start = buildOpenDungeonStart();
		const state = {
			...start,
			floor: AMULET_FLOOR - 1,
			traps: [
				{
					x: start.player.x + 1,
					y: start.player.y,
					kind: "trapdoor" as const,
					seen: false,
				},
			],
		};
		const next = deriveNextTurnState(state, move("east"));
		expect(next.status).toBe("playing");
		expect(next.floor).toBe(AMULET_FLOOR);
		expect(next.amulet).not.toBeUndefined();
		expect(next.events).toEqual([
			{ type: "trap-triggered", payload: { kind: "trapdoor", damage: 0 } },
			{ type: "floor-descended", payload: { floor: AMULET_FLOOR } },
		]);
	});

	it("climbing out of floor 1 with the amulet wins the run", () => {
		const start = buildDungeonGameState(40, 20, 12345);
		const state = {
			...start,
			floor: 1,
			hasAmulet: true,
			stairs: start.player,
		};
		const next = deriveNextTurnState(state, { type: "ascend" });
		expect(next.status).toBe("won");
		expect(next.events).toEqual([{ type: "game-won", payload: {} }]);
	});

	it("ignores moves once the run has been won", () => {
		const state = { ...buildArenaGameState(5, 5, 1), status: "won" as const };
		expect(deriveNextTurnState(state, move("east"))).toBe(state);
		expect(deriveNextTurnState(state, { type: "descend" })).toBe(state);
	});

	it("an enemy standing on the staircase gets bump-attacked, not skipped past", () => {
		const start = buildDungeonGameState(40, 20, 12345);
		const stairsPosition = { x: start.player.x + 1, y: start.player.y };
		const state = {
			...start,
			stairs: stairsPosition,
			enemies: [
				{
					...stairsPosition,
					kind: "zombie" as const,
					hp: TEST_ENEMY_HP,
					maxHp: TEST_ENEMY_HP,
					awake: true,
					speed: "normal" as const,
					held: false,
					carried: [],
					mean: false,
					gazeUsed: false,
					confused: false,
					cancelled: false,
					invisible: false,
				},
			],
			playerLevel: SURE_HIT_LEVEL,
		};
		const next = deriveNextTurnState(state, move("east"));
		expect(next.floor).toBe(1);
		expect(next.enemies[0]?.hp).toBeLessThan(TEST_ENEMY_HP);
	});

	it("an adjacent, awake venus-flytrap blocks every walk, but the turn is still spent", () => {
		const flytrap: Enemy = {
			x: 3,
			y: 2,
			kind: "venus-flytrap",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		};
		const state = {
			...buildArenaGameState(5, 5, 1),
			inventory: [EXPOSING_ARMOR],
			enemies: [flytrap],
			flytrapHoldDamage: 1 /* it has bitten once */,
		};
		/* even (2,1), still next to the flytrap at (3,2) */
		const next = deriveNextTurnState(state, move("north"));
		expect(next.player).toEqual(state.player); /* did not move */
		expect(next.playerFood).toBe(state.playerFood - 1); /* the turn was spent */
		expect(next.events).toEqual([
			{ type: "player-held", payload: { by: "venus-flytrap" } },
			/* still adjacent and awake, the flytrap squeezes again — its second bite costs 2 */
			{ type: "player-hit", payload: { by: "venus-flytrap", damage: 2 } },
		]);
	});

	it("an awake venus-flytrap that has not bitten yet does not hold the player", () => {
		const flytrap: Enemy = {
			x: 3,
			y: 2,
			kind: "venus-flytrap",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: true,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		};
		const state = { ...buildArenaGameState(5, 5, 1), enemies: [flytrap] };
		expect(deriveNextTurnState(state, move("west")).player).toEqual({
			x: 1,
			y: 2,
		});
	});

	it("attacking the holding venus-flytrap itself is unaffected by the hold", () => {
		const flytrap: Enemy = {
			x: 3,
			y: 2,
			kind: "venus-flytrap",
			hp: TEST_ENEMY_HP,
			maxHp: TEST_ENEMY_HP,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		};
		const state = {
			...buildArenaGameState(5, 5, 1),
			playerLevel: SURE_HIT_LEVEL,
			enemies: [flytrap],
		};
		const next = deriveNextTurnState(
			state,
			move("east"),
		); /* bumps into the flytrap */
		expect(next.player).toEqual(state.player); /* bump attacks never move */
		expect(next.enemies[0]?.hp).toBeLessThan(TEST_ENEMY_HP);
		expect(next.events.some((event) => event.type === "player-held")).toBe(
			false,
		);
	});

	it("a sleeping venus-flytrap does not hold the player", () => {
		const flytrap: Enemy = {
			x: 3,
			y: 2,
			kind: "venus-flytrap",
			hp: 3,
			maxHp: 3,
			awake: false,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		};
		const state = { ...buildArenaGameState(5, 5, 1), enemies: [flytrap] };
		const next = deriveNextTurnState(state, move("north"));
		expect(next.player).toEqual({ x: 2, y: 1 });
	});

	it("bumping a wall while held still spends no turn — the wall wins over the hold", () => {
		const flytrap: Enemy = {
			x: 2,
			y: 3,
			kind: "venus-flytrap",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		};
		/* player at (2,2) in a 3x3 arena: every direction but toward the
		 * flytrap (south) is a wall */
		const state = { ...buildArenaGameState(3, 3, 1), enemies: [flytrap] };
		expect(deriveNextTurnState(state, move("north"))).toBe(state);
	});

	it("blocks stepping onto the staircase while held", () => {
		const start = buildOpenDungeonStart();
		const flytrap: Enemy = {
			x: start.player.x + 1,
			y: start.player.y,
			kind: "venus-flytrap",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		};
		const state = {
			...start,
			stairs: { x: start.player.x + 1, y: start.player.y },
			enemies: [{ ...flytrap, x: start.player.x, y: start.player.y + 1 }],
			flytrapHoldDamage: 1,
		};
		/* the flytrap sits south of the player, the stairs east — held, the step is blocked */
		const next = deriveNextTurnState(state, move("east"));
		expect(next.floor).toBe(state.floor);
		expect(next.player).toEqual(state.player);
		/* the flytrap's own attack roll that follows is seed-dependent — only the hold is asserted */
		expect(next.events[0]).toEqual({
			type: "player-held",
			payload: { by: "venus-flytrap" },
		});
	});

	it("once the holding flytrap is dead, the player can move away freely", () => {
		const flytrap: Enemy = {
			x: 3,
			y: 2,
			kind: "venus-flytrap",
			hp: 3,
			maxHp: 3,
			awake: true,
			speed: "normal" as const,
			held: false,
			carried: [],
			mean: false,
			gazeUsed: false,
			confused: false,
			cancelled: false,
			invisible: false,
		};
		const held = {
			...buildArenaGameState(5, 5, 1),
			enemies: [flytrap],
			flytrapHoldDamage: 1,
		};
		expect(deriveNextTurnState(held, move("north")).player).toEqual(
			held.player,
		);

		const freed = { ...held, enemies: [] }; /* the flytrap has been slain */
		expect(deriveNextTurnState(freed, move("north")).player).toEqual({
			x: 2,
			y: 1,
		});
	});

	it("quit marks the game as exited without touching the rest", () => {
		const state = buildArenaGameState(5, 5, 1);
		const exited = deriveNextTurnState(state, { type: "quit" });
		expect(exited.status).toBe("exited");
		expect(exited.player).toEqual(state.player);
		expect(exited.terrain).toBe(state.terrain);
	});

	it("save marks the game as suspended; enemies get no turn", () => {
		const state = {
			...buildArenaGameState(9, 3, 1),
			enemies: [zombie(5, 1)] /* adjacent — would hit if enemies acted */,
		};
		const suspended = deriveNextTurnState(state, { type: "save" });
		expect(suspended.status).toBe("suspended");
		expect(suspended.playerHp).toBe(state.playerHp);
		expect(suspended.enemies).toEqual(state.enemies);
		/* saving is not a game-world event — the log stays untouched */
		expect(suspended.events).toEqual(state.events);

		const dead = { ...state, status: "dead" as const };
		expect(deriveNextTurnState(dead, { type: "save" })).toBe(dead);
	});
});
