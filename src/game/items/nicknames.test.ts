import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../initialState.ts";
import { deriveNextTurnState } from "../nextTurnState.ts";
import type { GameState, HeldItem } from "../state.ts";
import {
	canNicknameItem,
	deriveItemNicknameState,
	findItemNickname,
	findShownNickname,
	listDiscoveredKinds,
} from "./nicknames.ts";

const POTION: HeldItem = { itemId: 1, kind: "heal-potion" };
const SCROLL: HeldItem = { itemId: 2, kind: "mapping-scroll" };
const FOOD: HeldItem = { itemId: 3, kind: "food-ration" };
const MACE: HeldItem = {
	itemId: 4,
	kind: "weapon",
	weaponKind: "mace",
	equipped: true,
	cursed: false,
	hitBonus: 0,
	damageBonus: 0,
	quantity: 1,
};

const arena = (overrides: Partial<GameState> = {}): GameState => ({
	...buildArenaGameState(9, 5, 1),
	inventory: [POTION, SCROLL, FOOD, MACE],
	...overrides,
});

describe("canNicknameItem", () => {
	it("takes a potion, scroll, ring or wand whose kind is still unknown", () => {
		expect(canNicknameItem(POTION, [])).toBe(true);
		expect(canNicknameItem(SCROLL, [])).toBe(true);
	});

	it("refuses a known kind, food and equipment", () => {
		expect(canNicknameItem(POTION, ["heal-potion"])).toBe(false);
		expect(canNicknameItem(FOOD, [])).toBe(false);
		expect(canNicknameItem(MACE, [])).toBe(false);
	});
});

describe("deriveItemNicknameState", () => {
	it("names the held item's kind, trimmed", () => {
		const named = deriveItemNicknameState(arena(), 1, "  たぶん回復 ");
		expect(named.itemNicknames).toEqual([
			{ kind: "heal-potion", nickname: "たぶん回復" },
		]);
	});

	it("renames in place, keeping the order they were named in", () => {
		const named = deriveItemNicknameState(
			deriveItemNicknameState(arena(), 1, "A"),
			2,
			"B",
		);
		const renamed = deriveItemNicknameState(named, 1, "C");
		expect(renamed.itemNicknames).toEqual([
			{ kind: "heal-potion", nickname: "C" },
			{ kind: "mapping-scroll", nickname: "B" },
		]);
		expect(findItemNickname(renamed.itemNicknames, "heal-potion")).toBe("C");
	});

	it("takes the name away when it is left blank", () => {
		const named = deriveItemNicknameState(arena(), 1, "A");
		expect(deriveItemNicknameState(named, 1, "  ").itemNicknames).toEqual([]);
	});

	it("changes nothing for an item not held, one that cannot be named, or the same name", () => {
		const state = arena();
		expect(deriveItemNicknameState(state, 99, "A")).toBe(state);
		expect(deriveItemNicknameState(state, 3, "A")).toBe(state);
		expect(deriveItemNicknameState(state, 1, "")).toBe(state);
		const named = deriveItemNicknameState(state, 1, "A");
		expect(deriveItemNicknameState(named, 1, "A")).toBe(named);
	});
});

describe("the name-item action", () => {
	it("spends no turn: nobody moves and no food is eaten", () => {
		const state = arena();
		const next = deriveNextTurnState(state, {
			type: "name-item",
			payload: { itemId: 1, nickname: "たぶん回復" },
		});
		expect(next.itemNicknames).toHaveLength(1);
		expect(next.playerFood).toBe(state.playerFood);
		expect(next.turnsOnCurrentFloor).toBe(state.turnsOnCurrentFloor);
	});

	it("does nothing once the run is over", () => {
		const state = arena({ status: "dead" });
		expect(
			deriveNextTurnState(state, {
				type: "name-item",
				payload: { itemId: 1, nickname: "A" },
			}),
		).toBe(state);
	});
});

describe("findShownNickname", () => {
	it("shows a nickname only while the kind is unidentified", () => {
		const nicknames = [{ kind: "heal-potion", nickname: "A" }] as const;
		expect(findShownNickname("heal-potion", [], nicknames)).toBe("A");
		expect(
			findShownNickname("heal-potion", ["heal-potion"], nicknames),
		).toBeUndefined();
		expect(findShownNickname("poison-potion", [], nicknames)).toBeUndefined();
	});
});

describe("listDiscoveredKinds", () => {
	it("lists a family's identified kinds in kind order, then its nicknamed ones as named", () => {
		const state = {
			identifiedItemKinds: [
				"poison-potion",
				"heal-potion",
				"mapping-scroll",
			] as const,
			itemNicknames: [
				{ kind: "haste-self-potion", nickname: "A" },
				{ kind: "slow-wand", nickname: "B" },
				{ kind: "confusion-potion", nickname: "C" },
				/* named before it was identified: listed once, as identified */
				{ kind: "heal-potion", nickname: "D" },
			] as const,
		};
		expect(listDiscoveredKinds(state, "potion")).toEqual([
			"heal-potion",
			"poison-potion",
			"haste-self-potion",
			"confusion-potion",
		]);
		expect(listDiscoveredKinds(state, "scroll")).toEqual(["mapping-scroll"]);
		expect(listDiscoveredKinds(state, "ring")).toEqual([]);
		expect(listDiscoveredKinds(state, "wand")).toEqual(["slow-wand"]);
	});
});
