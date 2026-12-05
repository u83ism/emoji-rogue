import { describe, expect, it } from "vitest";
import { ENEMY_KIND_VALUES } from "../../../game/events.ts";
import {
	ENEMY_NAMES,
	EQUIPMENT_NAMES,
	formatDeathMessage,
	formatEnemyName,
	formatItemDisplayName,
	ITEM_NAMES,
} from "./gameNames.ts";

describe("formatEnemyName", () => {
	it("names a seen monster by its kind and an unseen one 「何か」", () => {
		expect(formatEnemyName("bat")).toBe(ENEMY_NAMES.bat);
		expect(formatEnemyName("something")).toBe("何か");
	});
});

describe("formatDeathMessage", () => {
	it("names the monster that killed the player", () => {
		for (const kind of ENEMY_KIND_VALUES) {
			expect(formatDeathMessage(kind)).toBe(`${ENEMY_NAMES[kind]}にやられた……`);
		}
	});

	it("has its own line for each cause that is not a monster", () => {
		const lines = (["hunger", "trap", "hypothermia", "bolt"] as const).map(
			formatDeathMessage,
		);
		expect(new Set(lines).size).toBe(4);
		expect(formatDeathMessage("hunger")).toBe("空腹のあまり倒れた……");
	});
});

describe("formatItemDisplayName", () => {
	it("names a weapon or armor by which one it is", () => {
		expect(formatItemDisplayName("weapon", [], "mace")).toBe(
			EQUIPMENT_NAMES.mace,
		);
	});

	it("hides an unidentified kind behind a generic name until identified", () => {
		expect(formatItemDisplayName("heal-potion", [])).toBe("未鑑定の薬");
		expect(formatItemDisplayName("heal-potion", ["heal-potion"])).toBe(
			ITEM_NAMES["heal-potion"],
		);
	});

	it("always names a kind that needs no identifying", () => {
		expect(formatItemDisplayName("food-ration", [])).toBe(
			ITEM_NAMES["food-ration"],
		);
	});
});
