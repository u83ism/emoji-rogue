import { describe, expect, it } from "vitest";
import type { HeldItem } from "../../game/state.ts";
import { toNamingPhase, toNamingStep } from "./inventoryNaming.ts";
import {
	CLOSED_INVENTORY,
	type InventoryKeypress,
	NICKNAME_MAX_COLUMNS,
	type VerbsPhase,
} from "./inventoryPhase.ts";

const potion: HeldItem = { itemId: 7, kind: "heal-potion" };
const verbs: VerbsPhase = {
	kind: "verbs",
	item: potion,
	cursor: 2,
	listCursor: 0,
};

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

describe("toNamingPhase", () => {
	it("offers the kind's nickname to edit, or nothing when it has none", () => {
		expect(
			toNamingPhase(verbs, [{ kind: "heal-potion", nickname: "たぶん回復" }])
				.text,
		).toBe("たぶん回復");
		expect(toNamingPhase(verbs, []).text).toBe("");
	});
});

describe("toNamingStep", () => {
	const naming = toNamingPhase(verbs, []);

	it("reads every key as text, letters that are commands elsewhere too", () => {
		const typed = ["i", "j", "た"].reduce((phase, input) => {
			const step = toNamingStep(phase, press({ input }));
			return step.phase.kind === "naming" ? step.phase : phase;
		}, naming);
		expect(typed.text).toBe("ijた");
		expect(toNamingStep(typed, press({ isErase: true })).phase).toEqual({
			...typed,
			text: "ij",
		});
	});

	it("stops at NICKNAME_MAX_COLUMNS", () => {
		const step = toNamingStep(
			naming,
			press({ input: "x".repeat(NICKNAME_MAX_COLUMNS + 5) }),
		);
		expect(step.phase).toEqual({
			...naming,
			text: "x".repeat(NICKNAME_MAX_COLUMNS),
		});
	});

	it("names the kind on Enter and goes back to the verbs on Esc", () => {
		expect(
			toNamingStep(
				{ ...naming, text: "たぶん回復" },
				press({ isReturn: true }),
			),
		).toEqual({
			phase: CLOSED_INVENTORY,
			action: {
				type: "name-item",
				payload: { itemId: 7, nickname: "たぶん回復" },
			},
		});
		expect(toNamingStep(naming, press({ isEscape: true })).phase).toBe(verbs);
	});
});
