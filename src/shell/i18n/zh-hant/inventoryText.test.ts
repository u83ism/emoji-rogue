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

describe("inventory rows", () => {
	it("counts a stack, and shows known numbers", () => {
		expect(formatHeldItemLabel(ARROWS, [])).toBe("箭×12");
		expect(formatHeldItemLabel(ARROWS, [], undefined, [1])).toBe(
			"箭×12（命中+0，傷害+0）",
		);
	});

	it("titles the pack and names the verbs", () => {
		expect(formatInventoryTitle(3)).toBe("背包（Enter選擇，Esc關閉） 3/26");
		expect(formatItemVerbLabel("use", ARROWS)).toBe("裝備");
	});
});
