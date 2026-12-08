import { describe, expect, it } from "vitest";
import {
	formatDeathMessage,
	formatEnemyName,
	formatItemDisplayName,
} from "./gameNames.ts";

describe("gameNames", () => {
	it("names monsters, hidden ones too", () => {
		expect(formatEnemyName("yeti")).toBe("熊");
		expect(formatEnemyName("something")).toBe("某物");
	});

	it("hides an unidentified kind behind its generic name", () => {
		expect(formatItemDisplayName("heal-potion", [])).toBe("未鑑定的藥水");
		expect(formatItemDisplayName("heal-potion", ["heal-potion"])).toBe(
			"治療藥水",
		);
	});

	it("words a death", () => {
		expect(formatDeathMessage("troll")).toBe("被巨魔打倒了……");
	});
});
