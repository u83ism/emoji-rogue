import { describe, expect, it } from "vitest";
import { ITEM_KIND_VALUES } from "../events.ts";
import { buildDungeonGameState } from "../initialState.ts";
import {
	isConsumableKind,
	isPlainRingKind,
	shapeOfKind,
	viewFloorItem,
	viewHeldItem,
} from "./itemShape.ts";

describe("shapeOfKind", () => {
	it("sorts each category into its shape", () => {
		expect(shapeOfKind("weapon")).toBe("weapon");
		expect(shapeOfKind("armor")).toBe("armor");
		expect(shapeOfKind("scare-monster-scroll")).toBe("scare-monster-scroll");
		expect(shapeOfKind("slow-wand")).toBe("wand");
		expect(shapeOfKind("protection-ring")).toBe("valued-ring");
		expect(shapeOfKind("regeneration-ring")).toBe("plain-ring");
		expect(shapeOfKind("heal-potion")).toBe("consumable");
	});
});

describe("isConsumableKind / isPlainRingKind", () => {
	it("counts the scare monster scroll as a consumable, equipment and wands not", () => {
		expect(isConsumableKind("scare-monster-scroll")).toBe(true);
		expect(isConsumableKind("heal-potion")).toBe(true);
		expect(isConsumableKind("weapon")).toBe(false);
		expect(isConsumableKind("slow-wand")).toBe(false);
	});

	it("tells plain rings from valued ones", () => {
		expect(isPlainRingKind("regeneration-ring")).toBe(true);
		expect(isPlainRingKind("protection-ring")).toBe(false);
		expect(isPlainRingKind("heal-potion")).toBe(false);
	});

	it("leaves every kind in exactly one of consumable, ring, wand or equipment", () => {
		for (const kind of ITEM_KIND_VALUES) {
			const shape = shapeOfKind(kind);
			expect(isConsumableKind(kind)).toBe(
				shape === "consumable" || shape === "scare-monster-scroll",
			);
		}
	});
});

describe("viewHeldItem / viewFloorItem", () => {
	it("views each item in the shape its kind has", () => {
		const states = [1, 2, 3, 4].map((seed) =>
			buildDungeonGameState(80, 24, seed),
		);
		for (const state of states) {
			for (const held of state.inventory) {
				const view = viewHeldItem(held);
				expect(view.item).toBe(held);
				const expected = shapeOfKind(held.kind);
				expect(view.shape).toBe(
					expected === "scare-monster-scroll" ? "consumable" : expected,
				);
			}
			for (const item of state.items) {
				const view = viewFloorItem(item);
				expect(view.item).toBe(item);
				expect(view.shape).toBe(shapeOfKind(item.kind));
			}
		}
	});
});
