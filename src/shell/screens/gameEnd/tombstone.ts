import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../../renderer/index.js";
import { calculateTextWidth, wrapText } from "../textPages/pagination.js";

// The tombstone a death ends on — original Rogue's rip[] (rip.c's death()),
// drawn in emoji tiles like the title's logo (本人, 2026-12-03): a stone of
// 🪦, the words written inside it, standing on grass and flowers that run
// the screen's whole width (本人, 2026-12-03).
//
// Like the map, a tile is a fixed two columns and every row is one plain
// string. The words inside are padded to an exact column count; Japanese
// text is two columns a character and ASCII one, both known up front.

const STONE = "🪦";
const GRASS = "🌱";
const FLOWER = "🌷";
const BLANK_CELL = "  ";

/** Tiles across the whole stone, its two sides included. */
const STONE_CELLS = 14;
/** Columns between the two sides, where the words go. */
const INSIDE_COLUMNS = (STONE_CELLS - 2) * 2;
/** Every third tile of the grass is a flower. */
const FLOWER_EVERY = 3;

export interface TombstoneText {
	readonly playerName: string;
	/** The purse after the death tax — what the tombstone's "N Au" shows. */
	readonly gold: number;
	/** How the run ended, e.g. "B12Fでトロルに倒された" (rankingText.ts). */
	readonly epitaph: string;
	readonly year: number;
}

const centerInside = (text: string): string => {
	const room = INSIDE_COLUMNS - calculateTextWidth(text);
	const left = Math.floor(room / 2);
	return " ".repeat(left) + text + " ".repeat(room - left);
};

/** The words written on the stone, top to bottom — the epitaph wrapped to fit. */
const listInscription = (text: TombstoneText): readonly string[] => [
	"",
	"安らかに眠れ",
	"",
	text.playerName,
	`${text.gold} ゴールド`,
	"",
	...wrapText(text.epitaph, INSIDE_COLUMNS - 2),
	"",
	String(text.year),
	"",
];

/** The tombstone as text rows, ready to print one under another. */
export const buildTombstoneRows = (
	text: TombstoneText,
	profile: TerminalProfile,
): readonly string[] => {
	const stone = formatGlyphForTerminal(STONE, profile);
	const tiles = (count: number): string => stone.repeat(count);
	const blanks = (count: number): string => BLANK_CELL.repeat(count);
	return [
		`${blanks(2)}${tiles(STONE_CELLS - 4)}${blanks(2)}`,
		`${blanks(1)}${stone}${blanks(STONE_CELLS - 4)}${stone}${blanks(1)}`,
		...listInscription(text).map(
			(line) => `${stone}${centerInside(line)}${stone}`,
		),
	];
};

/** The ground the stone stands on: `cells` tiles of grass, every third a flower. */
export const buildGroundRow = (cells: number): string =>
	Array.from({ length: cells }, (_, index) =>
		index % FLOWER_EVERY === 1 ? FLOWER : GRASS,
	).join("");
