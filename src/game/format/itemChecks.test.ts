import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../initialState.ts";
import { checkFloorItem, checkHeldItem } from "./itemChecks.ts";

const roundTrip = (value: unknown): unknown =>
	JSON.parse(JSON.stringify(value));

/** Floor items from several generated floors, so most item shapes turn up. */
const floorItems = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(
	(seed) => buildDungeonGameState(80, 24, seed).items,
);

describe("checkHeldItem", () => {
	it("accepts and rebuilds every starting held item", () => {
		const { inventory } = buildDungeonGameState(80, 24, 1);
		expect(inventory.length).toBeGreaterThan(0);
		for (const held of inventory) {
			expect(checkHeldItem(roundTrip(held))).toEqual({ ok: true, value: held });
		}
	});

	it("rejects an unknown kind and a non-record", () => {
		expect(checkHeldItem({ itemId: 1, kind: "potion" }).ok).toBe(false);
		expect(checkHeldItem("heal-potion").ok).toBe(false);
	});

	it("names the field that fails", () => {
		expect(checkHeldItem({ itemId: -1, kind: "heal-potion" })).toEqual({
			ok: false,
			error: "itemId",
		});
	});
});

describe("checkFloorItem", () => {
	it("accepts and rebuilds generated floor items", () => {
		expect(floorItems.length).toBeGreaterThan(0);
		for (const item of floorItems) {
			expect(checkFloorItem(roundTrip(item))).toEqual({
				ok: true,
				value: item,
			});
		}
	});

	it("rejects an item off the grid's coordinate range", () => {
		expect(checkFloorItem({ x: -1, y: 0, kind: "heal-potion" }).ok).toBe(false);
	});

	it("reads anything but true as a never-picked-up scare monster scroll", () => {
		expect(
			checkFloorItem({
				x: 1,
				y: 1,
				kind: "scare-monster-scroll",
				pickedUp: "yes",
			}),
		).toEqual({
			ok: true,
			value: { x: 1, y: 1, kind: "scare-monster-scroll", pickedUp: false },
		});
	});
});
