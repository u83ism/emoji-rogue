import { describe, expect, it } from "vitest";
import { seedToState } from "../../../rng.ts";
import { buildDungeonGameState } from "../../initialState.ts";
import type { HeldItem } from "../../state.ts";
import { deriveFleeingTheftResult } from "./enemyFlee.ts";

const RNG = seedToState(1);
const food: HeldItem = { itemId: 90, kind: "food-ration" };
const potion: HeldItem = { itemId: 91, kind: "heal-potion" };

const startingArrows = (): Extract<HeldItem, { kind: "weapon" }> => {
	const arrows = buildDungeonGameState(80, 24, 1).inventory.find(
		(held): held is Extract<HeldItem, { kind: "weapon" }> =>
			held.kind === "weapon" && held.weaponKind === "arrow",
	);
	if (arrows === undefined) {
		throw new Error("unreachable: the starting pack holds arrows");
	}
	return arrows;
};

describe("deriveFleeingTheftResult — thief", () => {
	it("takes nothing from an empty purse and consumes no rng", () => {
		const result = deriveFleeingTheftResult("thief", RNG, 0, [], 1, 1);
		expect(result).toEqual({
			rng: RNG,
			goldCollected: 0,
			inventory: [],
			event: { type: "gold-stolen", payload: { amount: 0 } },
		});
	});

	it("steals some gold, never more than the player carries", () => {
		for (const carried of [1, 30, 5000]) {
			const result = deriveFleeingTheftResult("thief", RNG, carried, [], 1, 5);
			const event = result.event;
			expect(event?.type).toBe("gold-stolen");
			const stolen = carried - result.goldCollected;
			expect(stolen).toBeGreaterThan(0);
			expect(stolen).toBeLessThanOrEqual(carried);
			expect(event).toEqual({
				type: "gold-stolen",
				payload: { amount: stolen },
			});
			expect(result.rng).not.toEqual(RNG);
		}
	});
});

describe("deriveFleeingTheftResult — nymph", () => {
	it("takes nothing and stays when nothing unequipped is magic", () => {
		const result = deriveFleeingTheftResult("nymph", RNG, 10, [food], 1, 1);
		expect(result).toEqual({
			rng: RNG,
			goldCollected: 10,
			inventory: [food],
			event: undefined,
		});
	});

	it("steals a magic item, leaving food alone", () => {
		const result = deriveFleeingTheftResult(
			"nymph",
			RNG,
			10,
			[food, potion],
			1,
			1,
		);
		expect(result.inventory).toEqual([food]);
		expect(result.event).toEqual({
			type: "item-stolen",
			payload: { kind: "heal-potion" },
		});
	});

	it("never takes what is worn", () => {
		const worn = { ...startingArrows(), hitBonus: 2, equipped: true };
		const result = deriveFleeingTheftResult("nymph", RNG, 0, [worn], 1, 1);
		expect(result.event).toBeUndefined();
	});

	it("takes one off an enchanted bundle of weapons", () => {
		const bundle = {
			...startingArrows(),
			hitBonus: 1,
			quantity: 10,
			equipped: false,
		};
		const result = deriveFleeingTheftResult("nymph", RNG, 0, [bundle], 1, 1);
		expect(result.inventory).toEqual([{ ...bundle, quantity: 9 }]);
	});
});
