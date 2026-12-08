import { describe, expect, it } from "vitest";
import { formatReplayNotice, formatSeedNotice } from "./systemMessages.ts";

describe("system messages", () => {
	it("says where a replay is, and gives the seed", () => {
		expect(formatReplayNotice(10, 10, 5, false)).toBe(
			"重播結束（共10步）。按Esc返回標題",
		);
		expect(formatSeedNotice(42)).toBe("這次冒險的種子：42");
	});
});
