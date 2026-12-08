import { describe, expect, it } from "vitest";
import { formatNameHint, formatTerminalTooSmall } from "./titleText.ts";

describe("formatNameHint", () => {
	it("says how long a name may be and what a blank one becomes", () => {
		expect(formatNameHint(8)).toBe(
			"墓石とランキングに出ます(全角8文字まで。空欄なら「名無し」)",
		);
	});
});

describe("formatTerminalTooSmall", () => {
	it("gives the terminal's size and the size the map needs", () => {
		const note = formatTerminalTooSmall(
			{ columns: 120, rows: 30 },
			{ columns: 160, rows: 40 },
		);
		expect(note).toContain("いま120桁×30行");
		expect(note).toContain("160桁×40行以上");
	});
});
