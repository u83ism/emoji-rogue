// Line wrapping and paging for the text screens (manual, catalog). Text is
// wrapped here, by an estimated column width, instead of letting Ink wrap
// it: a page has to know exactly how many terminal rows it fills to fit
// the map-height box, and Ink only finds that out while rendering.
//
// The estimate counts anything from U+1100 up as two columns. That is
// never narrower than what a terminal draws (an ambiguous-width character
// such as "−" counted as 2 but drawn as 1 just ends the line early), so a
// wrapped line never overflows and gets wrapped a second time by Ink.

import { DUNGEON_HEIGHT } from "../../../game/initialState.ts";

const WIDE_CHARACTER_START = 0x1100;

/** Body lines per page: the map-height box less the page's title, blank and footer lines. */
export const PAGE_BODY_LINES = DUNGEON_HEIGHT - 3;
/** Columns text is wrapped to: 80 (half the map's 160, for line length that reads well), less margin for a carried-over kinsoku character. */
export const PAGE_WRAP_WIDTH = 76;

/** One display line of a text page. `glyph` (an emoji) is drawn before `text`, padded per terminal. */
export interface PageLine {
	readonly text: string;
	readonly glyph?: string;
	readonly tone: "heading" | "body" | "note";
}

export const BLANK_PAGE_LINE: PageLine = { text: "", tone: "body" };

/** Characters that must not start a line (Japanese kinsoku, and Chinese full-width punctuation) — they stay on the line before. */
// biome-ignore format: one character per entry
const NO_LINE_START = new Set([
	"。", "、", ")", "」", "』", "・", "ー", "〜",
	"，", "！", "？", "：", "；", "）",
]);

export const calculateCharacterWidth = (character: string): number =>
	(character.codePointAt(0) ?? 0) >= WIDE_CHARACTER_START ? 2 : 1;

export const calculateTextWidth = (text: string): number =>
	Array.from(text).reduce(
		(sum, character) => sum + calculateCharacterWidth(character),
		0,
	);

/** A run of ASCII letters, digits and number punctuation ("70", "1d8", "5.4", "+4") wraps as one word; anything else one character at a time. */
const WRAP_TOKEN_PATTERN = /[0-9A-Za-z.%+-]+|./gsu;

/**
 * Hard-wraps `text` into lines of at most `width` estimated columns, plus
 * at most one no-line-start character carried over (callers leave a
 * column or two of margin for it). Breaks between any two Japanese
 * characters — there are no spaces to break at — but never inside an
 * ASCII word or number, and drops a space left at a line's start.
 */
export const wrapText = (text: string, width: number): readonly string[] => {
	const lines: string[] = [];
	let current = "";
	let currentWidth = 0;
	for (const token of text.match(WRAP_TOKEN_PATTERN) ?? []) {
		const tokenWidth = calculateTextWidth(token);
		const fits = currentWidth + tokenWidth <= width;
		if (!fits && current !== "" && !NO_LINE_START.has(token)) {
			lines.push(current);
			current = "";
			currentWidth = 0;
			if (token === " ") {
				continue;
			}
		}
		current += token;
		currentWidth += tokenWidth;
	}
	if (current !== "" || lines.length === 0) {
		lines.push(current);
	}
	return lines;
};

/**
 * Packs blocks of lines into pages of at most `capacity` lines. A block
 * (one catalog entry, one manual section) is kept on one page when it
 * fits; one that is longer than a whole page continues on the next. Pages
 * are separated by a blank line between blocks, which is dropped at a
 * page's top.
 */
export const paginateBlocks = <Line>(
	blocks: readonly (readonly Line[])[],
	capacity: number,
	blankLine: Line,
): readonly (readonly Line[])[] => {
	const pages: Line[][] = [];
	let page: Line[] = [];
	for (const block of blocks) {
		const separator = page.length === 0 ? [] : [blankLine];
		if (page.length + separator.length + block.length > capacity) {
			if (page.length > 0) {
				pages.push(page);
			}
			page = [];
		} else {
			page.push(...separator);
		}
		for (const line of block) {
			if (page.length === capacity) {
				pages.push(page);
				page = [];
			}
			page.push(line);
		}
	}
	if (page.length > 0 || pages.length === 0) {
		pages.push(page);
	}
	return pages;
};
