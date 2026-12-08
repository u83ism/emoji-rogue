import { describe, expect, it } from "vitest";
import { formatNameHint, formatTerminalTooSmall } from "./titleText.ts";

describe("title words", () => {
	it("gives the name's length and the terminal's size", () => {
		expect(formatNameHint(8)).toBe(
			"會顯示在墓碑和排行榜上（最多8個漢字。留空則為「無名氏」）",
		);
		expect(
			formatTerminalTooSmall(
				{ columns: 120, rows: 30 },
				{ columns: 160, rows: 40 },
			),
		).toContain("當前120列×30行");
	});
});
