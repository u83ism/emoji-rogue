import { describe, expect, it } from "vitest";
import type { Direction, HeldItem } from "../../game/state.ts";
import {
	CLOSED_INVENTORY,
	type InventoryKeypress,
	type InventoryPack,
	type InventoryPhase,
	type InventoryStep,
	OPENED_INVENTORY,
	type VerbsPhase,
} from "./inventoryPhase.ts";
import { toInventoryStep } from "./inventorySteps.ts";

const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
const dart: HeldItem = {
	itemId: 2,
	kind: "weapon",
	weaponKind: "dart",
	equipped: false,
	cursed: false,
	hitBonus: 0,
	damageBonus: 0,
	quantity: 9,
};
const wand: HeldItem = { itemId: 3, kind: "slow-wand", charges: 3 };
const scroll: HeldItem = { itemId: 4, kind: "identify-potion-scroll" };
const blindness: HeldItem = { itemId: 5, kind: "blindness-potion" };

const press = (
	overrides: Partial<InventoryKeypress> = {},
): InventoryKeypress => ({
	input: "",
	isReturn: false,
	isEscape: false,
	isErase: false,
	direction: undefined,
	...overrides,
});
const ENTER = press({ isReturn: true });
const ESCAPE = press({ isEscape: true });
const toward = (direction: Direction): InventoryKeypress =>
	press({ direction });

/** A pack of `inventory`, every kind in it known except the potions, which may be nicknamed. */
const packOf = (inventory: readonly HeldItem[]): InventoryPack => ({
	inventory,
	identifiedItemKinds: ["slow-wand", "identify-potion-scroll"],
	itemNicknames: [],
	throwShortcutItemId: undefined,
});

/** Feeds the keypresses in order from an opened overlay; returns the last step. */
const runKeys = (
	inventory: readonly HeldItem[],
	keys: readonly InventoryKeypress[],
	from: InventoryPhase = OPENED_INVENTORY,
) =>
	keys.reduce<InventoryStep>(
		(step, keypress) =>
			toInventoryStep(step.phase, keypress, packOf(inventory)),
		{ phase: from },
	);

describe("toInventoryStep", () => {
	it("moves down the pack and opens the verb menu for the row under the cursor", () => {
		const step = runKeys([potion, dart], [toward("south"), ENTER]);
		expect(step.phase).toEqual({
			kind: "verbs",
			item: dart,
			cursor: 0,
			listCursor: 1,
		});
		expect(step.action).toBeUndefined();
	});

	it("uses the chosen item with Enter on the first verb", () => {
		expect(runKeys([potion], [ENTER, ENTER])).toEqual({
			phase: CLOSED_INVENTORY,
			action: { type: "use-item", payload: { itemId: 1 } },
		});
	});

	it("drops with the last verb", () => {
		const step = runKeys([potion], [ENTER, toward("south"), ENTER]);
		expect(step.action).toEqual({ type: "drop-item", payload: { itemId: 1 } });
	});

	it("asks for a nickname with the last verb of a kind still unknown", () => {
		const step = runKeys(
			[blindness],
			[ENTER, toward("south"), toward("south"), ENTER],
		);
		expect(step.phase).toMatchObject({ kind: "naming", text: "" });
	});

	it("asks a direction before throwing, then throws that way", () => {
		const asked = runKeys([dart], [ENTER, toward("south"), ENTER]);
		expect(asked.phase.kind).toBe("direction");
		/* a key that is no direction keeps asking */
		expect(
			toInventoryStep(asked.phase, press({ input: "x" }), packOf([dart])),
		).toEqual({ phase: asked.phase });
		expect(
			toInventoryStep(asked.phase, toward("west"), packOf([dart])).action,
		).toEqual({
			type: "throw-item",
			payload: { itemId: 2, direction: "west" },
		});
	});

	it("registers a weapon for the `t` key, and clears it once registered", () => {
		expect(
			runKeys([dart], [ENTER, toward("south"), toward("south"), ENTER]),
		).toEqual({
			phase: CLOSED_INVENTORY,
			action: { type: "register-throw-shortcut", payload: { itemId: 2 } },
		});
		const registered = { ...packOf([dart]), throwShortcutItemId: 2 };
		const verbs: VerbsPhase = {
			kind: "verbs",
			item: dart,
			cursor: 2,
			listCursor: 0,
		};
		expect(toInventoryStep(verbs, ENTER, registered).action).toEqual({
			type: "clear-throw-shortcut",
		});
	});

	it("asks a wand's direction on use", () => {
		const asked = runKeys([wand], [ENTER, ENTER]);
		expect(asked.phase.kind).toBe("direction");
		expect(
			toInventoryStep(asked.phase, toward("northeast"), packOf([wand])).action,
		).toEqual({
			type: "use-item",
			payload: { itemId: 3, direction: "northeast" },
		});
	});

	it("points the identify scroll at the potion under the target cursor", () => {
		const inventory = [scroll, dart, potion, blindness];
		const step = runKeys(inventory, [ENTER, ENTER, toward("south"), ENTER]);
		expect(step).toEqual({
			phase: CLOSED_INVENTORY,
			action: {
				type: "use-item",
				payload: { itemId: 4, targetItemId: 5 },
			},
		});
	});

	it("reads the identify scroll without a target when no potion is held", () => {
		expect(runKeys([scroll], [ENTER, ENTER]).action).toEqual({
			type: "use-item",
			payload: { itemId: 4 },
		});
	});

	it("steps back one menu per Esc, keeping where the cursor was", () => {
		const inventory = [potion, dart];
		const verbs: VerbsPhase = {
			kind: "verbs",
			item: dart,
			cursor: 1,
			listCursor: 1,
		};
		expect(
			toInventoryStep(
				{ kind: "direction", item: dart, back: verbs },
				ESCAPE,
				packOf(inventory),
			).phase,
		).toEqual(verbs);
		expect(toInventoryStep(verbs, ESCAPE, packOf(inventory)).phase).toEqual({
			kind: "list",
			cursor: 1,
		});
		expect(
			toInventoryStep({ kind: "list", cursor: 1 }, ESCAPE, packOf(inventory))
				.phase,
		).toEqual(CLOSED_INVENTORY);
	});

	it("closes the pack with i too, now that letters no longer pick rows", () => {
		expect(runKeys([potion], [press({ input: "i" })]).phase).toEqual(
			CLOSED_INVENTORY,
		);
	});

	it("does nothing on Enter over an empty pack", () => {
		expect(runKeys([], [ENTER]).phase).toEqual(OPENED_INVENTORY);
	});

	it("leaves a closed overlay closed", () => {
		expect(toInventoryStep(CLOSED_INVENTORY, ENTER, packOf([potion]))).toEqual({
			phase: CLOSED_INVENTORY,
		});
	});
});
