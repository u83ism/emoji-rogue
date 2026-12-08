import { describe, expect, it } from "vitest";
import { formatReplayNotice, formatSeedNotice } from "./systemMessages.ts";

describe("system messages", () => {
	it("says where a replay is, and gives the seed", () => {
		expect(formatReplayNotice(10, 10, 5, false)).toBe(
			"回放结束（共10步）。按Esc返回标题",
		);
		expect(formatSeedNotice(42)).toBe("这次冒险的种子：42");
	});
});
