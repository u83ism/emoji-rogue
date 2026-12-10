import { describe, expect, it } from "vitest";
import { type RngState, stepUniform, toRngState } from "../../rng.ts";
import {
	calculateGoldAmountMax,
	GOLD_AMOUNT_MIN,
	THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME,
} from "../balance.ts";
import { buildArenaGameState } from "../initialState.ts";
import type { Enemy, GameState, Item } from "../state.ts";
import {
	deriveCarriedItemsDropState,
	deriveThiefGoldDropState,
} from "./deathDrops.ts";

const monster = (kind: Enemy["kind"], x: number, y: number): Enemy => ({
	x,
	y,
	kind,
	hp: 0,
	maxHp: 5,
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

/* a 9x9 arena — one lit room x 1..7, y 1..7 — the player at (4,4); the monster died east of them */
const arena: GameState = buildArenaGameState(9, 9, 1);
const thief = monster("thief", 5, 4);
const potion: Item = { x: 0, y: 0, kind: "heal-potion" };

/** Successive rng states from seed 1 — a spread of rolls to look across. */
const buildSpreadRngStates = (): readonly RngState[] => {
	const states: RngState[] = [];
	let rng = toRngState(1);
	for (let i = 0; i < 200; i++) {
		states.push(rng);
		rng = stepUniform(rng).state;
	}
	return states;
};

const isBeside = (position: { x: number; y: number }, at: Enemy): boolean =>
	Math.abs(position.x - at.x) <= 1 && Math.abs(position.y - at.y) <= 1;

const isPlayerTile = (state: GameState, x: number, y: number): boolean =>
	x === state.player.x && y === state.player.y;

describe("deriveCarriedItemsDropState", () => {
	it("drops the pack on different bare tiles around where the monster died, never the player's", () => {
		const tiles = new Set<string>();
		for (const rng of buildSpreadRngStates()) {
			const next = deriveCarriedItemsDropState(
				{ ...arena, rng },
				{ ...thief, carried: [potion, potion] },
			);
			expect(next.items).toHaveLength(2);
			const [first, second] = next.items;
			expect(
				first && second && first.x === second.x && first.y === second.y,
			).toBe(false);
			for (const item of next.items) {
				expect(isBeside(item, thief)).toBe(true);
				expect(isPlayerTile(next, item.x, item.y)).toBe(false);
				tiles.add(`${item.x},${item.y}`);
			}
		}
		/* fallpos(): any of the eight bare tiles, not always the same one */
		expect(tiles.size).toBe(8);
	});

	it("loses what has nowhere to fall", () => {
		const around: Item[] = [];
		for (let x = 4; x <= 6; x++) {
			for (let y = 3; y <= 5; y++) {
				if (!isPlayerTile(arena, x, y)) {
					around.push({ x, y, kind: "food-ration" });
				}
			}
		}
		const next = deriveCarriedItemsDropState(
			{ ...arena, items: around },
			{ ...thief, carried: [potion] },
		);
		expect(next.items).toEqual(around);
	});
});

describe("deriveThiefGoldDropState", () => {
	const GOLD_AMOUNT_MAX = calculateGoldAmountMax(1);

	const dropsAtLevel = (playerLevel: number): readonly number[] =>
		buildSpreadRngStates().map((rng) => {
			const next = deriveThiefGoldDropState(
				{ ...arena, rng, playerLevel },
				thief,
			);
			/* it falls beside where the thief died, for the player to pick up */
			expect(next.goldCollected).toBe(arena.goldCollected);
			expect(next.events).toEqual(arena.events);
			expect(next.goldPiles).toHaveLength(arena.goldPiles.length + 1);
			const pile = next.goldPiles.at(-1);
			if (pile === undefined) {
				throw new Error("no pile");
			}
			expect(isBeside(pile, thief)).toBe(true);
			expect(isPlayerTile(next, pile.x, pile.y)).toBe(false);
			return pile.amount;
		});

	it("leaves one gold pile's worth, or five on a passed magic save — more often at a higher level", () => {
		const isBigDrop = (amount: number): boolean => amount > GOLD_AMOUNT_MAX;
		const lowLevelDrops = dropsAtLevel(1);
		for (const amount of lowLevelDrops) {
			expect(amount).toBeGreaterThanOrEqual(GOLD_AMOUNT_MIN);
			expect(amount).toBeLessThanOrEqual(
				GOLD_AMOUNT_MAX * THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME,
			);
		}
		const lowLevelBigDrops = lowLevelDrops.filter(isBigDrop).length;
		expect(lowLevelBigDrops).toBeGreaterThan(0);
		expect(lowLevelBigDrops).toBeLessThan(lowLevelDrops.length / 2);
		expect(dropsAtLevel(10).filter(isBigDrop).length).toBeGreaterThan(
			lowLevelBigDrops,
		);
	});

	it("leaves nothing above the deepest floor reached, or with nowhere for it to fall", () => {
		const climbing = { ...arena, floor: 3, deepestFloor: 5 };
		expect(deriveThiefGoldDropState(climbing, thief)).toBe(climbing);
		const around: Item[] = [];
		for (let x = 4; x <= 6; x++) {
			for (let y = 3; y <= 5; y++) {
				around.push({ x, y, kind: "food-ration" });
			}
		}
		const crowded = { ...arena, items: around };
		expect(deriveThiefGoldDropState(crowded, thief).goldPiles).toEqual(
			crowded.goldPiles,
		);
	});
});
