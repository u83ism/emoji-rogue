import { describe, expect, it } from "vitest";
import type { HeldItem } from "../../../game/state.ts";
import {
	formatHeldItemLabel,
	formatInventoryTitle,
	formatItemVerbLabel,
} from "./inventoryText.ts";

const ARROWS: HeldItem = {
	itemId: 1,
	kind: "weapon",
	weaponKind: "arrow",
	quantity: 12,
	hitBonus: 0,
	damageBonus: 0,
	cursed: false,
	equipped: false,
};

describe("formatHeldItemLabel", () => {
	it("says what an unidentified kind is called", () => {
		const nicknames = [{ kind: "slow-wand", nickname: "maybe slow" }] as const;
		expect(
			formatHeldItemLabel(
				{ itemId: 2, kind: "slow-wand", charges: 3 },
				[],
				undefined,
				[],
				nicknames,
			),
		).toMatch(/ called maybe slow$/);
	});

	it("counts a stack, and shows known numbers in brackets", () => {
		expect(formatHeldItemLabel(ARROWS, [])).toBe("12 arrows");
		expect(formatHeldItemLabel(ARROWS, [], undefined, [1])).toBe(
			"12 arrows [hit +0, damage +0]",
		);
	});

	it("marks an equipped item and its curse", () => {
		expect(
			formatHeldItemLabel({ ...ARROWS, equipped: true, cursed: true }, []),
		).toMatch(/ 12 arrows \[hit \+0, damage \+0, cursed\]$/);
	});
});

describe("formatInventoryTitle", () => {
	it("appends the held count over capacity", () => {
		expect(formatInventoryTitle(3)).toBe(
			"Pack (Enter to choose, Esc to close) 3/26",
		);
	});
});

describe("formatItemVerbLabel", () => {
	it("calls using a weapon equipping it", () => {
		expect(formatItemVerbLabel("use", ARROWS)).toBe("Equip");
		expect(formatItemVerbLabel("drop", ARROWS)).toBe("Drop");
	});
});
