import { describe, expect, it } from "vitest";
import { formatFloorArrivalName, formatScoreSummary } from "./messages.ts";

describe("formatFloorArrivalName", () => {
	it("spells the level out letter by letter", () => {
		expect(formatFloorArrivalName(12)).toBe("L E V E L   1 2");
	});
});

describe("formatScoreSummary", () => {
	it("sums up the run", () => {
		expect(formatScoreSummary(500, 4, 3, 120, false)).toBe(
			"Score: 500 (level 3, dungeon level 4, 120 gold, without the Amulet)",
		);
	});
});
