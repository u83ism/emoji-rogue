import { describe, expect, it } from "vitest";
import { encodePointKey } from "../pointkey.ts";
import { toRng, toRngState } from "../rng.ts";
import { PLAYER_MAX_HP, PLAYER_START_STRENGTH } from "./balance.ts";
import { pickHallucinatedEnemyKind } from "./enemies/hallucination.ts";
import { buildArenaGameState } from "./initialState.ts";
import { rollItemAppearances } from "./items/appearances.ts";
import type { Enemy, GameState } from "./state.ts";
import {
	computePlayerVisiblePoints,
	deriveExploredState,
	findVisibleEnemies,
	toEnemyName,
} from "./vision.ts";

/**
 * A 7x3 corridor (column-major): one walkable row at y=1, cut in half by a
 * blocking wall at x=3.
 */
const CORRIDOR_TERRAIN: readonly (readonly number[])[] = [
	[1, 1, 1],
	[1, 0, 1],
	[1, 0, 1],
	[1, 1, 1],
	[1, 0, 1],
	[1, 0, 1],
	[1, 1, 1],
];

const buildUnexplored = (width: number, height: number): boolean[][] => {
	const columns: boolean[][] = [];
	for (let x = 0; x < width; x++) {
		columns.push(new Array<boolean>(height).fill(false));
	}
	return columns;
};

describe("computePlayerVisiblePoints", () => {
	/** A 15x9 arena whose middle is one room x 4..10, y 2..6; the player at its center (7,4). */
	const withRoom = (dark: boolean): GameState => ({
		...buildArenaGameState(15, 9, 1),
		explored: buildUnexplored(15, 9),
		rooms: [{ x1: 4, y1: 2, x2: 10, y2: 6, dark, maze: false }],
	});

	it("in a lit room, the whole room is seen, walls and doors included", () => {
		const visible = computePlayerVisiblePoints(withRoom(false));
		expect(visible.has(encodePointKey(3, 1))).toBe(true);
		expect(visible.has(encodePointKey(11, 7))).toBe(true);
		expect(visible.has(encodePointKey(12, 4))).toBe(false);
	});

	it("in a dark room or a corridor, only the eight tiles around", () => {
		const visible = computePlayerVisiblePoints(withRoom(true));
		expect(visible.size).toBe(9);
		expect(visible.has(encodePointKey(8, 5))).toBe(true);
		expect(visible.has(encodePointKey(9, 4))).toBe(false);
		const corridor = { ...withRoom(false), rooms: [] };
		expect(computePlayerVisiblePoints(corridor).size).toBe(9);
	});

	it("blind, nothing but the player's own tile", () => {
		const blind = { ...withRoom(false), blindTurnsRemaining: 3 };
		expect([...computePlayerVisiblePoints(blind)]).toEqual([
			encodePointKey(7, 4),
		]);
	});

	it("a dark room's floor is forgotten once the player is out of it, its walls are not", () => {
		const inside = deriveExploredState(withRoom(true));
		expect(inside.explored[8]?.[5]).toBe(true);
		expect(inside.explored[3]?.[1]).toBe(false);
		/* walk out east past the wall, onto (12,4) */
		const outside = deriveExploredState({
			...inside,
			player: { x: 12, y: 4 },
			explored: inside.explored.map((column, x) =>
				column.map((seen, y) => seen || (x === 11 && y === 4)),
			),
		});
		expect(outside.explored[8]?.[5]).toBe(false);
		expect(outside.explored[11]?.[4]).toBe(true);
	});
});

describe("deriveExploredState", () => {
	it("adds visible cells, keeps old ones, and leaves hidden cells dark", () => {
		const explored = buildUnexplored(7, 3);
		const beyondWallColumn = explored[5];
		if (beyondWallColumn === undefined) {
			throw new Error("unreachable: column 5 exists in a 7-wide grid");
		}
		beyondWallColumn[1] = true; /* pretend this was seen earlier */

		const state: GameState = {
			width: 7,
			height: 3,
			terrain: CORRIDOR_TERRAIN,
			explored,
			player: { x: 1, y: 1 },
			playerHp: 10,
			playerMaxHp: PLAYER_MAX_HP,
			playerLevel: 1,
			playerExperience: 0,
			playerStrength: PLAYER_START_STRENGTH,
			playerMaxStrength: PLAYER_START_STRENGTH,
			playerFood: 100,
			hungerStage: "fed",
			confusedTurnsRemaining: 0,
			levitationTurnsRemaining: 0,
			blindTurnsRemaining: 0,
			paralyzedTurnsRemaining: 0,
			playerRunFlag: false,
			nextHitConfuses: false,
			frozen: false,
			hiddenTiles: [],
			hasteTurnsRemaining: 0,
			hasteMoveSpent: false,
			seeInvisibleTurnsRemaining: 0,
			stuckTurnsRemaining: 0,
			rooms: [],
			appearances: rollItemAppearances(toRng(toRngState(1))),
			detectMonstersTurnsRemaining: 0,
			hallucinatingTurnsRemaining: 0,
			enemies: [],
			items: [],
			inventory: [],
			nextItemId: 1,
			identifiedItemKinds: [],
			knownItemIds: [],
			itemNicknames: [],
			throwShortcutItemId: undefined,
			sensedItems: [],
			goldPiles: [],
			goldCollected: 0,
			traps: [],
			floor: 1,
			deepestFloor: 1,
			playerName: "",
			seed: 1,
			turnsOnCurrentFloor: 0,
			quietTurns: 0,
			flytrapHoldDamage: 0,
			floorsWithoutFood: 0,
			wandererDelayTurns: 70,
			wandererRollTurns: 0,
			stairs: { x: 2, y: 1 },
			amulet: undefined,
			hasAmulet: false,
			events: [],
			rng: toRngState(1),
			status: "playing",
		};
		const next = deriveExploredState(state);

		expect(next.explored[2]?.[1]).toBe(true); /* newly visible */
		expect(next.explored[5]?.[1]).toBe(true); /* remembered */
		expect(next.explored[4]?.[1]).toBe(false); /* never seen */
		expect(state.explored[2]?.[1]).toBe(false); /* input not mutated */
	});

	it("explores nothing new while blind — not even the tile next door", () => {
		const explored = buildUnexplored(7, 3);
		const state: GameState = {
			width: 7,
			height: 3,
			terrain: CORRIDOR_TERRAIN,
			explored,
			player: { x: 1, y: 1 },
			playerHp: 10,
			playerMaxHp: PLAYER_MAX_HP,
			playerLevel: 1,
			playerExperience: 0,
			playerStrength: PLAYER_START_STRENGTH,
			playerMaxStrength: PLAYER_START_STRENGTH,
			playerFood: 100,
			hungerStage: "fed",
			confusedTurnsRemaining: 0,
			levitationTurnsRemaining: 0,
			blindTurnsRemaining: 5,
			paralyzedTurnsRemaining: 0,
			playerRunFlag: false,
			nextHitConfuses: false,
			frozen: false,
			hiddenTiles: [],
			hasteTurnsRemaining: 0,
			hasteMoveSpent: false,
			seeInvisibleTurnsRemaining: 0,
			stuckTurnsRemaining: 0,
			rooms: [],
			appearances: rollItemAppearances(toRng(toRngState(1))),
			detectMonstersTurnsRemaining: 0,
			hallucinatingTurnsRemaining: 0,
			enemies: [],
			items: [],
			inventory: [],
			nextItemId: 1,
			identifiedItemKinds: [],
			knownItemIds: [],
			itemNicknames: [],
			throwShortcutItemId: undefined,
			sensedItems: [],
			goldPiles: [],
			goldCollected: 0,
			traps: [],
			floor: 1,
			deepestFloor: 1,
			playerName: "",
			seed: 1,
			turnsOnCurrentFloor: 0,
			quietTurns: 0,
			flytrapHoldDamage: 0,
			floorsWithoutFood: 0,
			wandererDelayTurns: 70,
			wandererRollTurns: 0,
			stairs: { x: 2, y: 1 },
			amulet: undefined,
			hasAmulet: false,
			events: [],
			rng: toRngState(1),
			status: "playing",
		};
		const next = deriveExploredState(state);

		expect(next.explored[1]?.[1]).toBe(true); /* player's own tile */
		/* original Rogue's cansee(): blind, not even the tile next door */
		expect(next.explored[2]?.[1]).toBe(false);
		expect(next.explored[3]?.[1]).toBe(false);
	});
});

describe("findVisibleEnemies", () => {
	const zombie = (x: number, y: number): Enemy => ({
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

	it("returns every enemy inside the player's field of view", () => {
		const near = zombie(6, 4);
		const far = zombie(7, 4);
		const state = { ...buildArenaGameState(9, 9, 1), enemies: [near, far] };
		expect(findVisibleEnemies(state)).toEqual([near, far]);
	});

	it("returns an empty array when no enemies are visible", () => {
		const state = buildArenaGameState(9, 9, 1);
		expect(findVisibleEnemies(state)).toEqual([]);
	});
});

describe("a maze room (original Rogue's ISMAZE)", () => {
	/* a 15x9 arena whose middle (box x 3..11, y 1..7) is a maze; the player at (7,4) */
	const inMaze = (): GameState => ({
		...buildArenaGameState(15, 9, 1),
		explored: buildUnexplored(15, 9),
		rooms: [{ x1: 4, y1: 2, x2: 10, y2: 6, dark: false, maze: true }],
	});
	const zombieAt = (x: number, y: number): Enemy => ({
		x,
		y,
		kind: "zombie",
		hp: 2,
		maxHp: 2,
		awake: true,
		speed: "normal",
		held: false,
		carried: [],
		mean: false,
		gazeUsed: false,
		confused: false,
		cancelled: false,
		invisible: false,
	});

	it("shows only the tiles around the player, not the whole box", () => {
		expect(computePlayerVisiblePoints(inMaze()).size).toBe(9);
	});

	it("still shows every monster anywhere in the same maze, as cansee() of a room not dark", () => {
		const across = zombieAt(4, 2);
		const outside = zombieAt(13, 4);
		const state = { ...inMaze(), enemies: [across, outside] };
		expect(findVisibleEnemies(state)).toEqual([across]);
		expect(toEnemyName(state, across)).toBe("zombie");
		expect(toEnemyName(state, outside)).toBe("something");
		/* but nothing while blind */
		expect(findVisibleEnemies({ ...state, blindTurnsRemaining: 5 })).toEqual(
			[],
		);
	});

	it("is never forgotten on leaving, unlike a dark room", () => {
		const walked = deriveExploredState(inMaze());
		const left = deriveExploredState({ ...walked, player: { x: 13, y: 4 } });
		expect(left.explored[7]?.[4]).toBe(true);
	});
});

describe("toEnemyName", () => {
	const monster = (kind: Enemy["kind"], x: number, y: number): Enemy => ({
		x,
		y,
		kind,
		hp: 5,
		maxHp: 5,
		awake: true,
		speed: "normal",
		held: false,
		carried: [],
		mean: false,
		gazeUsed: false,
		confused: false,
		cancelled: false,
		invisible: kind === "phantom",
	});

	it("names a monster in sight by its kind, and one out of sight, a phantom or anything while blind as something", () => {
		/* a 9x5 arena — one lit room — the player at (4,2) */
		const lit = buildArenaGameState(9, 5, 1);
		expect(toEnemyName(lit, monster("zombie", 7, 3))).toBe("zombie");
		expect(toEnemyName(lit, monster("phantom", 5, 2))).toBe("something");
		expect(
			toEnemyName(
				{ ...lit, seeInvisibleTurnsRemaining: 5 },
				monster("phantom", 5, 2),
			),
		).toBe("phantom");
		expect(
			toEnemyName({ ...lit, blindTurnsRemaining: 5 }, monster("zombie", 5, 2)),
		).toBe("something");
		const dark = {
			...lit,
			rooms: [
				{
					...lit.rooms[0],
					x1: 1,
					y1: 1,
					x2: 7,
					y2: 3,
					dark: true,
					maze: false,
				},
			],
		};
		expect(toEnemyName(dark, monster("zombie", 7, 3))).toBe("something");
		expect(toEnemyName(dark, monster("zombie", 5, 3))).toBe("zombie");
		/* detecting monsters names them all */
		expect(
			toEnemyName(
				{ ...dark, detectMonstersTurnsRemaining: 5 },
				monster("zombie", 7, 3),
			),
		).toBe("zombie");
	});

	it("names a seen monster by the false one the map draws while hallucinating, and an unseen one still as something", () => {
		const hallucinating = {
			...buildArenaGameState(9, 5, 1),
			hallucinatingTurnsRemaining: 5,
			turnsOnCurrentFloor: 3,
		};
		/* the zombie at (7,3) is drawn as a hobgoblin this turn: (7*7 + 3*13 + 3) % 26 = 13 */
		const zombie = monster("zombie", 7, 3);
		expect(pickHallucinatedEnemyKind(zombie, 3)).toBe("hobgoblin");
		expect(toEnemyName(hallucinating, zombie)).toBe("hobgoblin");
		expect(
			toEnemyName(
				{ ...hallucinating, blindTurnsRemaining: 5 },
				monster("zombie", 5, 2),
			),
		).toBe("something");
	});
});
