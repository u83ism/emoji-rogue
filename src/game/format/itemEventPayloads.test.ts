import { describe, expect, it } from "vitest";
import { at } from "../../indexing.ts";
import { ARMOR_KIND_VALUES, WEAPON_KIND_VALUES } from "../events.ts";
import {
	emptyPayload,
	ITEM_EVENT_PAYLOAD_VALIDATORS,
	isItemEventPayload,
} from "./itemEventPayloads.ts";

describe("emptyPayload", () => {
	it("accepts any payload", () => {
		expect(emptyPayload({})).toBe(true);
	});
});

describe("isItemEventPayload", () => {
	it("accepts an item kind without a variant", () => {
		expect(isItemEventPayload({ kind: "heal-potion" })).toBe(true);
	});

	it("accepts a weapon or armor variant only on its own kind", () => {
		const weaponKind = at(WEAPON_KIND_VALUES, 0);
		const armorKind = at(ARMOR_KIND_VALUES, 0);
		expect(isItemEventPayload({ kind: "weapon", variant: weaponKind })).toBe(
			true,
		);
		expect(isItemEventPayload({ kind: "armor", variant: armorKind })).toBe(
			true,
		);
		expect(isItemEventPayload({ kind: "weapon", variant: armorKind })).toBe(
			false,
		);
		expect(
			isItemEventPayload({ kind: "heal-potion", variant: weaponKind }),
		).toBe(false);
	});

	it("rejects an unknown kind", () => {
		expect(isItemEventPayload({ kind: "potion" })).toBe(false);
	});
});

describe("ITEM_EVENT_PAYLOAD_VALIDATORS", () => {
	it("checks player-healed's healing item and amount", () => {
		const validate = ITEM_EVENT_PAYLOAD_VALIDATORS["player-healed"];
		expect(validate({ by: "heal-potion", amount: 0 })).toBe(true);
		expect(validate({ by: "heal-potion", amount: -1 })).toBe(false);
		expect(validate({ by: "bat", amount: 3 })).toBe(false);
	});
});
