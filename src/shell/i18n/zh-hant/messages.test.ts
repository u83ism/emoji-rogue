import { describe, expect, it } from "vitest";
import { formatFloorArrivalName, formatScoreSummary } from "./messages.ts";

describe("messages", () => {
	it("names the floor on arriving, digits full-width", () => {
		expect(formatFloorArrivalName(12)).toBe("地 下 １ ２ 層");
	});

	it("sums up the run", () => {
		expect(formatScoreSummary(500, 4, 3, 120, true)).toBe(
			"分數：500（Lv.3，地下4層，所持金120，持有護符）",
		);
	});
});
