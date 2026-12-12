import {
	calculateCharacterWidth,
	calculateTextWidth,
} from "../textPages/pagination.ts";

// The words of a finished run's pages coming in (2026-12-11, chosen by the
// human out of mock-ups in scripts/demo-game-end-fade.ts): a sweep from the
// top-left to the bottom-right, each character going from nothing straight
// to its own color — no gray steps ("黒→白の方が潔い"). Emoji stay as they
// are; they can't be dimmed. Display only — nothing here enters GameState.

/** The box the sweep crosses, in columns and rows from its top-left. */
export interface RevealArea {
	readonly width: number;
	readonly height: number;
}

/** Whether the spot `x` columns across and `y` rows down is shown yet. */
export type Reveal = (x: number, y: number) => boolean;

/** The share of the time the sweep takes to cross from corner to corner. */
const SWEEP_SHARE = 0.6;
/**
 * Where a spot comes in, past the moment the sweep reaches it: half its
 * own share of the time, as the mock-up's characters came in once half lit.
 */
const SHOWN_AFTER = (1 - SWEEP_SHARE) / 2;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

/** The sweep `progress` (0-1) of the way through `area`. */
export const toReveal =
	(progress: number, area: RevealArea): Reveal =>
	(x, y) => {
		const diagonal = (clamp(x / area.width) + clamp(y / area.height)) / 2;
		return progress >= diagonal * SWEEP_SHARE + SHOWN_AFTER;
	};

/** Everything shown: a page with no sweep playing. */
export const REVEALED: Reveal = () => true;

/**
 * `text` written from column `x` of row `y`, each character not reached yet
 * left as blanks of its width — the line keeps its width, so nothing moves
 * as the words come in.
 */
export const formatRevealedText = (
	text: string,
	x: number,
	y: number,
	reveal: Reveal,
): string => {
	let column = x;
	return Array.from(text)
		.map((character) => {
			const width = calculateCharacterWidth(character);
			const isShown = reveal(column, y);
			column += width;
			return isShown ? character : " ".repeat(width);
		})
		.join("");
};

/** `text` centered in `width` columns, as Ink centers it, revealed from where it starts. */
export const formatCenteredRevealedText = (
	text: string,
	width: number,
	y: number,
	reveal: Reveal,
): string =>
	formatRevealedText(
		text,
		Math.floor((width - calculateTextWidth(text)) / 2),
		y,
		reveal,
	);
