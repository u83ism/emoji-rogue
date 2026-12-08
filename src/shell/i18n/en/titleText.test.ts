import { describe, expect, it } from "vitest";
import { formatNameHint, formatTerminalTooSmall } from "./titleText.ts";

describe("formatNameHint", () => {
	it("gives the name's length in letters", () => {
		expect(formatNameHint(8)).toBe(
			'Shown on the tombstone and the ranking (up to 16 letters; blank for "Nameless")',
		);
	});
});

describe("formatTerminalTooSmall", () => {
	it("gives the terminal's size and the size the map needs", () => {
		const note = formatTerminalTooSmall(
			{ columns: 120, rows: 30 },
			{ columns: 160, rows: 40 },
		);
		expect(note).toContain("now 120×30");
		expect(note).toContain("160 columns × 40 rows");
	});
});
