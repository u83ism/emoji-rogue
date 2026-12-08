import { describe, expect, it } from "vitest";
import {
	buildTitleLogoRows,
	TITLE_LOGO_CELL_COUNT,
	TITLE_LOGO_COLUMNS,
} from "./titleLogo.ts";

const countGlyph = (rows: readonly string[], glyph: string): number =>
	rows.join("").split(glyph).length - 1;

describe("buildTitleLogoRows", () => {
	it("draws EMOJI over ROGUE, a fixed two columns per cell", () => {
		const rows = buildTitleLogoRows(TITLE_LOGO_CELL_COUNT, "standard");
		expect(rows).toHaveLength(11);
		expect(rows[5]?.trim()).toBe("");
		// The E's top bar is four treasure tiles; ROGUE's R starts with three walls.
		expect(rows[0]?.startsWith("💎💎💎💎")).toBe(true);
		expect(rows[6]?.startsWith("🧱🧱🧱")).toBe(true);
		const spaceOnlyRow = buildTitleLogoRows(0, "standard")[0] ?? "";
		expect(spaceOnlyRow).toHaveLength(TITLE_LOGO_COLUMNS);
	});

	it("uses one glyph per letter", () => {
		const rows = buildTitleLogoRows(TITLE_LOGO_CELL_COUNT, "standard");
		const glyphs = ["💎", "💰", "💍", "📜", "🪄", "🧱"];
		const total = glyphs.reduce(
			(sum, glyph) => sum + countGlyph(rows, glyph),
			0,
		);
		expect(total).toBe(TITLE_LOGO_CELL_COUNT);
		// I (the wand) is the narrowest letter: 3 + 1 + 1 + 1 + 3 cells.
		expect(countGlyph(rows, "🪄")).toBe(9);
	});

	it("lays only the first cells while the logo builds up", () => {
		const glyphCount = (shown: number): number =>
			countGlyph(buildTitleLogoRows(shown, "standard"), "💎");
		expect(glyphCount(0)).toBe(0);
		expect(glyphCount(4)).toBe(4);
	});

	it("pads glyphs VS Code counts as one column", () => {
		const rows = buildTitleLogoRows(TITLE_LOGO_CELL_COUNT, "vscode");
		expect(rows.join("")).toContain("🪄 ");
	});
});
