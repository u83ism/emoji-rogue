import type { IUnicodeVersionProvider } from "@xterm/xterm";
import stringWidth from "string-width";

// The terminal's column widths, taken from the same string-width Ink lays
// its lines out with. Any disagreement makes Ink think a row is longer (or
// shorter) than the terminal draws it: with xterm.js's own Unicode 11
// tables, an emoji from Unicode 13 on (🦤 🪄 🪙 …) was one column to the
// terminal but two to Ink, so its row overflowed 160 columns, Ink wrapped
// it, and every row below shifted down and the top scrolled away.

const WIDTH_VERSION = "ink";

const widthCache = new Map<number, 0 | 1 | 2>();

const toCellWidth = (codepoint: number): 0 | 1 | 2 => {
	const cached = widthCache.get(codepoint);
	if (cached !== undefined) {
		return cached;
	}
	const measured = stringWidth(String.fromCodePoint(codepoint));
	const width = measured >= 2 ? 2 : measured === 1 ? 1 : 0;
	widthCache.set(codepoint, width);
	return width;
};

/* xterm.js's packing of a character's properties (UnicodeService.createPropertyValue): width in bits 1-2, "joins the preceding character" in bit 0 */
const packProperties = (width: number, joinsPreceding: boolean): number =>
	((width & 3) << 1) | (joinsPreceding ? 1 : 0);
const extractWidth = (properties: number): number => (properties >> 1) & 3;

/** Same joining rule as xterm.js's own Unicode providers: a zero-width mark rides on the character before it. */
const INK_WIDTH_PROVIDER: IUnicodeVersionProvider = {
	version: WIDTH_VERSION,
	wcwidth: toCellWidth,
	charProperties: (codepoint, preceding) => {
		const width = toCellWidth(codepoint);
		const precedingWidth = extractWidth(preceding);
		if (width === 0 && preceding !== 0 && precedingWidth !== 0) {
			return packProperties(Math.max(precedingWidth, width), true);
		}
		return packProperties(width, false);
	},
};

/** Makes the terminal count columns exactly as Ink does. */
export const updateTerminalWidthsToInk = (unicode: {
	register(provider: IUnicodeVersionProvider): void;
	activeVersion: string;
}): void => {
	unicode.register(INK_WIDTH_PROVIDER);
	unicode.activeVersion = WIDTH_VERSION;
};
