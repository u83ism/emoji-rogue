import { describe, expect, it } from "vitest";
import type { HeldItem } from "../../game/state.ts";
import {
	CLOSED_INVENTORY,
	type InventoryKeypress,
	type InventoryPack,
} from "./inventoryPhase.ts";
import { toInventoryStep } from "./inventorySteps.ts";
import {
	toThrowablesStep,
	toThrowShortcutPhase,
} from "./throwShortcutSteps.ts";

const weapon = (itemId: number, equipped: boolean): HeldItem => ({
	itemId,
	kind: "weapon",
	equipped,
	cursed: false,
	weaponKind: "dart",
	hitBonus: 0,
	damageBonus: 0,
	quantity: 9,
});
const wielded = weapon(1, true);
const darts = weapon(2, false);
const moreDarts = weapon(3, false);

const packOf = (
	inventory: readonly HeldItem[],
	throwShortcutItemId: number | undefined,
): InventoryPack => ({
	inventory,
	identifiedItemKinds: [],
	itemNicknames: [],
	throwShortcutItemId,
});

const press = (overrides: Partial<InventoryKeypress>): InventoryKeypress => ({
	input: "",
	isReturn: false,
	isEscape: false,
	isErase: false,
	direction: undefined,
	...overrides,
});

describe("toThrowShortcutPhase", () => {
	it("asks the registered weapon's direction, Esc going back to the map", () => {
		const phase = toThrowShortcutPhase(packOf([wielded, darts], 2));
		expect(phase).toEqual({
			kind: "direction",
			item: darts,
			back: CLOSED_INVENTORY,
		});
		expect(
			toInventoryStep(phase, press({ isEscape: true }), packOf([darts], 2))
				.phase,
		).toEqual(CLOSED_INVENTORY);
		expect(
			toInventoryStep(phase, press({ direction: "east" }), packOf([darts], 2)),
		).toEqual({
			phase: CLOSED_INVENTORY,
			action: { type: "throw-item", payload: { itemId: 2, direction: "east" } },
		});
	});

	it("opens the list when nothing usable is registered", () => {
		expect(toThrowShortcutPhase(packOf([darts], undefined))).toEqual({
			kind: "throwables",
			cursor: 0,
		});
		expect(toThrowShortcutPhase(packOf([wielded], 1))).toEqual({
			kind: "throwables",
			cursor: 0,
		});
	});
});

describe("toThrowablesStep", () => {
	const pack = packOf([wielded, darts, moreDarts], undefined);

	it("registers the weapon under the cursor and asks its direction", () => {
		const moved = toThrowablesStep(
			{ kind: "throwables", cursor: 0 },
			press({ direction: "south" }),
			pack,
		);
		expect(moved.phase).toEqual({ kind: "throwables", cursor: 1 });
		expect(
			toThrowablesStep(
				{ kind: "throwables", cursor: 1 },
				press({ isReturn: true }),
				pack,
			),
		).toEqual({
			phase: {
				kind: "direction",
				item: moreDarts,
				back: { kind: "throwables", cursor: 1 },
			},
			action: { type: "register-throw-shortcut", payload: { itemId: 3 } },
		});
	});

	it("does nothing on Enter with nothing to throw, and closes on Esc", () => {
		const empty = packOf([wielded], undefined);
		const phase = { kind: "throwables", cursor: 0 } as const;
		expect(toThrowablesStep(phase, press({ isReturn: true }), empty)).toEqual({
			phase,
		});
		expect(
			toThrowablesStep(phase, press({ isEscape: true }), empty).phase,
		).toEqual(CLOSED_INVENTORY);
	});
});
