import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../initialState.ts";
import type { HeldItem } from "../../state.ts";
import { deriveUseIdentifyScrollState } from "./identifyScrolls.ts";

const held: readonly HeldItem[] = [
	{ itemId: 1, kind: "poison-potion" },
	{ itemId: 2, kind: "mapping-scroll" },
];

describe("deriveUseIdentifyScrollState", () => {
	it("names the kind of the item it is pointed at, of its own sort only", () => {
		const state = { ...buildArenaGameState(9, 3, 1), inventory: held };
		expect(
			deriveUseIdentifyScrollState(state, "identify-scroll-scroll", 2)
				.identifiedItemKinds,
		).toEqual(["mapping-scroll"]);
		expect(
			deriveUseIdentifyScrollState(state, "identify-potion-scroll", 1)
				.identifiedItemKinds,
		).toEqual(["poison-potion"]);
		/* a scroll scroll pointed at a potion is wasted */
		const wasted = deriveUseIdentifyScrollState(
			state,
			"identify-scroll-scroll",
			1,
		);
		expect(wasted.identifiedItemKinds).toEqual([]);
		expect(wasted.events.at(-1)).toEqual({
			type: "scroll-wasted",
			payload: { kind: "identify-scroll-scroll" },
		});
	});
});

describe("the identify ring, wand or staff scroll", () => {
	it("names the kind and tells that very item's numbers", () => {
		const wand: HeldItem = { itemId: 5, kind: "slow-wand", charges: 4 };
		const state = {
			...buildArenaGameState(9, 3, 1),
			inventory: [...held, wand],
		};
		const read = deriveUseIdentifyScrollState(
			state,
			"identify-ring-wand-scroll",
			5,
		);
		expect(read.identifiedItemKinds).toEqual(["slow-wand"]);
		expect(read.knownItemIds).toEqual([5]);
		/* a potion is not its business */
		expect(
			deriveUseIdentifyScrollState(state, "identify-ring-wand-scroll", 1)
				.knownItemIds,
		).toEqual([]);
	});
});

describe("the identify weapon scroll", () => {
	it("tells a weapon's numbers without naming any kind", () => {
		const sword: HeldItem = {
			itemId: 7,
			kind: "weapon",
			weaponKind: "long-sword",
			equipped: false,
			cursed: false,
			hitBonus: 1,
			damageBonus: 2,
			quantity: 1,
		};
		const state = { ...buildArenaGameState(9, 3, 1), inventory: [sword] };
		const read = deriveUseIdentifyScrollState(
			state,
			"identify-weapon-scroll",
			7,
		);
		expect(read.knownItemIds).toEqual([7]);
		expect(read.identifiedItemKinds).toEqual([]);
		expect(read.events.at(-1)).toEqual({
			type: "item-numbers-known",
			payload: { itemId: 7 },
		});
	});
});
