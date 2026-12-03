import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../../renderer/index.js";
import { calculateTextWidth, wrapText } from "../textPages/pagination.js";

// The tombstone a death ends on — original Rogue's rip[] (rip.c's death()),
// drawn in emoji tiles like the title's logo (本人, 2026-12-03): a stone of
// 🪦, the words written inside it, standing on grass that runs the
// screen's whole width with two bouquets laid at its foot, bare ground on
// either side so they stand out from the grass (本人, 2026-12-03).
//
// Like the map, a tile is a fixed two columns and every row is one plain
// string. The words inside are padded to an exact column count; Japanese
// text is two columns a character and ASCII one, both known up front.

const STONE = "🪦";
const GRASS = "🌱";
const BOUQUET = "💐";
const BLANK_CELL = "  ";
/**
 * Two bouquets side by side with a bare tile on each side — Windows' 💐 is
 * as green as the 🌱 around it. Four tiles, so they center on the stone's
 * even width.
 */
const OFFERING = BLANK_CELL + BOUQUET.repeat(2) + BLANK_CELL;
const OFFERING_CELLS = 4;

/** Tiles across the whole stone, its two sides included. */
const STONE_CELLS = 14;
/** Columns the stone spans, as the terminal draws it. */
export const TOMBSTONE_COLUMNS = STONE_CELLS * 2;
/** Columns between the two sides, where the words go. */
const INSIDE_COLUMNS = (STONE_CELLS - 2) * 2;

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

/** The ground the stone stands on: `cells` tiles of grass, the bouquets in the middle. */
export const buildGroundRow = (cells: number): string => {
	const left = Math.floor((cells - OFFERING_CELLS) / 2);
	const right = cells - OFFERING_CELLS - left;
	return GRASS.repeat(left) + OFFERING + GRASS.repeat(right);
};
