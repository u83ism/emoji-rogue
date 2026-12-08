import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../../renderer/index.ts";

// The title's "EMOJI / ROGUE" logo, drawn in the game's own tiles (chosen
// on screen 2026-12-01 out of four mock-ups): EMOJI in treasure, one kind
// per letter so each letter reads as one shape, ROGUE in walls. Every glyph
// is already a map glyph, so it meets docs/emoji-policy.md as is.
//
// Like the map, a cell is a fixed two columns and a row is one plain
// string — no runtime width measurement places a tile.

type LetterShape = readonly string[];

const LETTER_SHAPES: Readonly<Record<string, LetterShape>> = {
	E: ["####", "#...", "###.", "#...", "####"],
	M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
	O: [".##.", "#..#", "#..#", "#..#", ".##."],
	J: ["...#", "...#", "...#", "#..#", ".##."],
	I: ["###", ".#.", ".#.", ".#.", "###"],
	R: ["###.", "#..#", "###.", "#.#.", "#..#"],
	G: [".###", "#...", "#.##", "#..#", ".###"],
	U: ["#..#", "#..#", "#..#", "#..#", ".##."],
};

interface LogoWord {
	readonly letters: string;
	/** One glyph per letter. */
	readonly glyphs: readonly string[];
}

const LOGO_WORDS: readonly LogoWord[] = [
	{ letters: "EMOJI", glyphs: ["💎", "💰", "💍", "📜", "🪄"] },
	{ letters: "ROGUE", glyphs: ["🧱", "🧱", "🧱", "🧱", "🧱"] },
];

const LETTER_HEIGHT = 5;
const LETTER_GAP = 1;
/** Both words come out 24 cells wide, so they stack flush. */
const LOGO_WIDTH_CELLS = 24;
/** The logo's width in terminal columns (an emoji cell is two). */
export const TITLE_LOGO_COLUMNS = LOGO_WIDTH_CELLS * 2;

interface LogoCell {
	readonly x: number;
	readonly y: number;
	readonly glyph: string;
}

const toLetterShape = (letter: string): LetterShape => {
	const shape = LETTER_SHAPES[letter];
	if (shape === undefined) {
		throw new Error(`titleLogo: no shape for letter "${letter}"`);
	}
	return shape;
};

/** The filled cells, letter by letter — the order the build-up shows them in. */
const LOGO_CELLS: readonly LogoCell[] = LOGO_WORDS.flatMap(
	(word, wordIndex) => {
		const top = wordIndex * (LETTER_HEIGHT + 1);
		let left = 0;
		return [...word.letters].flatMap((letter, letterIndex) => {
			const shape = toLetterShape(letter);
			const glyph = word.glyphs[letterIndex] ?? "";
			const cells = shape.flatMap((line, row) =>
				[...line].flatMap((mark, column) =>
					mark === "#" ? [{ x: left + column, y: top + row, glyph }] : [],
				),
			);
			left += (shape[0]?.length ?? 0) + LETTER_GAP;
			return cells;
		});
	},
);

export const TITLE_LOGO_CELL_COUNT = LOGO_CELLS.length;

const LOGO_HEIGHT = LOGO_WORDS.length * (LETTER_HEIGHT + 1) - 1;

/**
 * The logo as text rows with only the first `shownCount` cells laid —
 * the build-up animation's frame; pass TITLE_LOGO_CELL_COUNT for all of it.
 */
export const buildTitleLogoRows = (
	shownCount: number,
	profile: TerminalProfile,
): readonly string[] => {
	const grid = Array.from({ length: LOGO_HEIGHT }, () =>
		Array.from({ length: LOGO_WIDTH_CELLS }, () => "  "),
	);
	for (const cell of LOGO_CELLS.slice(0, shownCount)) {
		const row = grid[cell.y];
		if (row !== undefined) {
			row[cell.x] = formatGlyphForTerminal(cell.glyph, profile);
		}
	}
	return grid.map((row) => row.join(""));
};
