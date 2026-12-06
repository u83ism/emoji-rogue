import { describe, expect, it } from "vitest";
import { formatFloorArrivalName, formatScoreSummary } from "./messages.ts";

describe("formatScoreSummary", () => {
	it("includes the score, level, floor, gold, and amulet status", () => {
		expect(formatScoreSummary(1234, 5, 3, 150, true)).toBe(
			"スコア: 1234(Lv.3, B5F, 所持金150, 護符あり)",
		);
		expect(formatScoreSummary(100, 1, 1, 0, false)).toBe(
			"スコア: 100(Lv.1, B1F, 所持金0, 護符なし)",
		);
	});
});

describe("formatFloorArrivalName", () => {
	it("spaces the characters out, with the digits full-width", () => {
		expect(formatFloorArrivalName(5)).toBe("地 下 ５ 階");
		expect(formatFloorArrivalName(26)).toBe("地 下 ２ ６ 階");
	});
});
