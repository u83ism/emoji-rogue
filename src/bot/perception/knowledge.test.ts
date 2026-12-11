import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import { deriveExploredState } from "../../game/vision.ts";
import { encodePointKey } from "../../pointkey.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
	findHeldKnownItem,
	findKnownKind,
	isKnownCursed,
	mayHaveCharges,
} from "./knowledge.ts";

/** A 9x9 arena, one lit room inside its walls: the player at (4, 4) sees all of it. */
const litArena = (): GameState => buildArenaGameState(9, 9, 1);

/** The same arena unlit and unexplored: only the eight tiles around the player show. */
const darkArena = (): GameState => {
	const arena = buildArenaGameState(9, 9, 1);
	return deriveExploredState({
		...arena,
		rooms: [{ x1: 1, y1: 1, x2: 7, y2: 7, dark: true, maze: false }],
		explored: arena.explored.map((column) => column.map(() => false)),
	});
};

const observe = (
	state: GameState,
	previous: BotKnowledge = buildInitialBotKnowledge(),
): BotKnowledge => deriveNextBotKnowledge(state, previous, undefined);

describe("deriveNextBotKnowledge", () => {
	it("remembers the loot in sight", () => {
		const state = {
			...litArena(),
			items: [{ x: 6, y: 6, kind: "food-ration" as const }],
			goldPiles: [{ x: 2, y: 2, amount: 5 }],
		};
		const knowledge = observe(state);
		expect(knowledge.loot.get(encodePointKey(6, 6))).toBe("item");
		expect(knowledge.loot.get(encodePointKey(2, 2))).toBe("gold");
	});

	it("does not see loot out of sight", () => {
		const state = {
			...darkArena(),
			items: [{ x: 7, y: 7, kind: "food-ration" as const }],
		};
		expect(observe(state).loot.size).toBe(0);
	});

	it("forgets loot whose tile comes into sight empty", () => {
		const withItem = {
			...litArena(),
			items: [{ x: 6, y: 6, kind: "food-ration" as const }],
		};
		const remembered = observe(withItem);
		expect(observe({ ...withItem, items: [] }, remembered).loot.size).toBe(0);
	});

	it("knows the stairs only once their tile has been seen", () => {
		const unseen = { ...darkArena(), stairs: { x: 7, y: 7 } };
		expect(observe(unseen).stairs).toBeUndefined();
		const seen = { ...litArena(), stairs: { x: 7, y: 7 } };
		expect(observe(seen).stairs).toEqual({ x: 7, y: 7 });
	});

	it("walls off every tile never seen", () => {
		const knowledge = observe(darkArena());
		expect(knowledge.knownTerrain[4]?.[3]).toBe(0);
		expect(knowledge.knownTerrain[1]?.[1]).toBe(1);
	});

	it("counts a search where the player stands", () => {
		const state = litArena();
		const knowledge = deriveNextBotKnowledge(state, observe(state), {
			type: "search",
		});
		expect(knowledge.searchCounts.get(encodePointKey(4, 4))).toBe(1);
	});

	it("starts over on a new floor", () => {
		const state = {
			...litArena(),
			items: [{ x: 6, y: 6, kind: "food-ration" as const }],
		};
		const remembered = observe(state);
		expect(observe({ ...darkArena(), floor: 2 }, remembered).loot.size).toBe(0);
	});

	it("remembers a wand that fizzled, across floors", () => {
		const wand: HeldItem = { itemId: 3, kind: "slow-wand", charges: 0 };
		const state = { ...litArena(), inventory: [wand] };
		const before = observe(state);
		const fizzled = deriveNextBotKnowledge(
			{
				...state,
				events: [{ type: "wand-empty", payload: { kind: "slow-wand" } }],
			},
			before,
			{ type: "use-item", payload: { itemId: 3, direction: "north" } },
		);
		expect(fizzled.emptyWandIds.has(3)).toBe(true);
		expect(
			observe({ ...darkArena(), floor: 2 }, fizzled).emptyWandIds.has(3),
		).toBe(true);
	});

	it("records the armor class of worn armor", () => {
		const armor: HeldItem = {
			itemId: 4,
			kind: "armor",
			armorKind: "ring-mail",
			defenseBonus: -1,
			cursed: true,
			equipped: true,
			rustProtected: false,
		};
		const knowledge = observe({ ...litArena(), inventory: [armor] });
		expect(knowledge.wornArmorClasses.get(4)).toBe(8);
	});
});

const arena = (): GameState => buildArenaGameState(9, 9, 1);

const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
const wand: HeldItem = { itemId: 2, kind: "slow-wand", charges: 0 };
const mace: HeldItem = {
	itemId: 3,
	kind: "weapon",
	weaponKind: "mace",
	hitBonus: 0,
	damageBonus: 0,
	cursed: true,
	equipped: false,
	quantity: 1,
};

describe("findKnownKind", () => {
	it("hides an unidentified potion's kind", () => {
		expect(findKnownKind(arena(), potion)).toBeUndefined();
		expect(findKnownKind(arena(), potion) === undefined).toBe(true);
	});

	it("names it once identified", () => {
		const state = { ...arena(), identifiedItemKinds: ["heal-potion" as const] };
		expect(findKnownKind(state, potion)).toBe("heal-potion");
	});

	it("always names a weapon", () => {
		expect(findKnownKind(arena(), mace)).toBe("weapon");
	});
});

describe("findHeldKnownItem", () => {
	it("finds only items known to be of the kind", () => {
		const state = { ...arena(), inventory: [potion] };
		expect(findHeldKnownItem(state, ["heal-potion"])).toBeUndefined();
		const known = { ...state, identifiedItemKinds: ["heal-potion" as const] };
		expect(findHeldKnownItem(known, ["heal-potion"])).toBe(potion);
	});
});

describe("isKnownCursed", () => {
	it("shows a curse only on worn equipment", () => {
		expect(isKnownCursed(mace)).toBe(false);
		expect(isKnownCursed({ ...mace, equipped: true })).toBe(true);
	});
});

describe("mayHaveCharges", () => {
	it("trusts an unknown wand until it fizzles", () => {
		expect(mayHaveCharges(arena(), wand, new Set())).toBe(true);
		expect(mayHaveCharges(arena(), wand, new Set([2]))).toBe(false);
	});

	it("believes known charges", () => {
		const state = { ...arena(), knownItemIds: [2] };
		expect(mayHaveCharges(state, wand, new Set())).toBe(false);
	});
});
