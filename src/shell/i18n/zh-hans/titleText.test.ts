import { describe, expect, it } from "vitest";
import { formatNameHint, formatTerminalTooSmall } from "./titleText.ts";

describe("title words", () => {
	it("gives the name's length and the terminal's size", () => {
		expect(formatNameHint(8)).toBe(
			"会显示在墓碑和排行榜上（最多8个汉字。留空则为「无名氏」）",
		);
		expect(
			formatTerminalTooSmall(
				{ columns: 120, rows: 30 },
				{ columns: 160, rows: 40 },
			),
		).toContain("当前120列×30行");
	});
});
