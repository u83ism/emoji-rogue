import { describe, expect, it } from "vitest";
import { formatReplayNotice, formatSeedNotice } from "./systemMessages.ts";

describe("formatReplayNotice", () => {
	it("says where the replay is, or that it ended", () => {
		expect(formatReplayNotice(3, 10, 5, false)).toMatch(
			/^Replay 3\/10 moves 5 moves a second/,
		);
		expect(formatReplayNotice(10, 10, 5, false)).toBe(
			"End of the replay (10 moves). Esc to go back to the title",
		);
	});
});

describe("formatSeedNotice", () => {
	it("gives the seed", () => {
		expect(formatSeedNotice(42)).toBe("This adventure's seed: 42");
	});
});
