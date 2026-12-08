import { describe, expect, it } from "vitest";
import {
	formatDeathMessage,
	formatEnemyName,
	formatItemDisplayName,
	formatWithArticle,
} from "./gameNames.ts";

describe("formatEnemyName", () => {
	it("puts the before a monster's name, and keeps the game's renames", () => {
		expect(formatEnemyName("zombie")).toBe("the zombie");
		expect(formatEnemyName("yeti")).toBe("the bear");
		expect(formatEnemyName("something")).toBe("something");
	});
});

describe("articles and counts", () => {
	it("writes a or an", () => {
		expect(formatWithArticle("mace")).toBe("a mace");
		expect(formatWithArticle("arrow")).toBe("an arrow");
	});
});

describe("formatItemDisplayName", () => {
	it("hides an unidentified kind behind its generic name", () => {
		expect(formatItemDisplayName("heal-potion", [])).toBe("unknown potion");
		expect(formatItemDisplayName("heal-potion", ["heal-potion"])).toBe(
			"potion of healing",
		);
		expect(formatItemDisplayName("weapon", [], "long-sword")).toBe(
			"long sword",
		);
	});
});

describe("formatDeathMessage", () => {
	it("names the killer", () => {
		expect(formatDeathMessage("troll")).toBe("You are killed by a troll...");
		expect(formatDeathMessage("hunger")).toBe("You starve to death...");
	});
});
