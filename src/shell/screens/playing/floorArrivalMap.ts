import {
	REMEMBERED_FLOOR_CELL,
	REMEMBERED_WALL_CELL,
	TERRAIN_GLYPHS,
	UNEXPLORED_CELL,
} from "../../../game/emoji/glyphs.ts";
import type { Cell } from "../../../renderer/index.ts";

// The map coming in on arriving at a floor (floorArrival.ts): emoji can't
// fade, so the shown tiles first appear as the shadows the map remembers
// seen tiles in, brightening up from black, then the emoji come in on a
// diagonal from the top-left to the bottom-right. Only colors change —
// every cell stays one glyph wide, as on the map.

/** Black: where the name and the shadows fade in from. */
export const FADE_FROM_COLOR = "#000000";

/** `from` toward `to` by `amount` (0-1), both #rrggbb. */
export const mixColor = (from: string, to: string, amount: number): string => {
	const channel = (hex: string, index: number): number =>
		Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
	return `#${[0, 1, 2]
		.map((index) =>
			Math.round(
				channel(from, index) +
					(channel(to, index) - channel(from, index)) * amount,
			)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
};

/** A shown tile as a shadow — a wall's or a floor's remembered color — `amount` (0-1) of the way up from black. */
const toShadowCell = (cell: Cell, amount: number): Cell => {
	if (cell === UNEXPLORED_CELL) {
		return cell;
	}
	const shadow =
		cell.glyph === TERRAIN_GLYPHS[1]?.glyph
			? REMEMBERED_WALL_CELL
			: REMEMBERED_FLOOR_CELL;
	return {
		glyph: UNEXPLORED_CELL.glyph,
		bg: mixColor(FADE_FROM_COLOR, shadow.bg ?? FADE_FROM_COLOR, amount),
	};
};

/** The share of the emoji half the diagonal takes to cross what is shown. */
const SWEEP_SHARE = 0.9;

/** The box around every shown tile, so the diagonal crosses what is there rather than the whole floor. */
interface ShownBounds {
	readonly minX: number;
	readonly minY: number;
	/** Width plus height: the diagonal's length in steps. */
	readonly span: number;
}

const findShownBounds = (grid: readonly (readonly Cell[])[]): ShownBounds => {
	const shown = grid.flatMap((row, y) =>
		row.flatMap((cell, x) => (cell === UNEXPLORED_CELL ? [] : [{ x, y }])),
	);
	if (shown.length === 0) {
		return { minX: 0, minY: 0, span: 1 };
	}
	const xs = shown.map((point) => point.x);
	const ys = shown.map((point) => point.y);
	const minX = Math.min(...xs);
	const minY = Math.min(...ys);
	return {
		minX,
		minY,
		span: Math.max(1, Math.max(...xs) - minX + (Math.max(...ys) - minY)),
	};
};

/**
 * The map `progress` (0-1) of the way in: over the first half the shadows
 * brighten, over the second the emoji come in from the top-left corner of
 * what is shown to its bottom-right.
 */
export const buildIncomingGrid = (
	grid: readonly (readonly Cell[])[],
	progress: number,
): Cell[][] => {
	if (progress < 0.5) {
		return grid.map((row) =>
			row.map((cell) => toShadowCell(cell, progress * 2)),
		);
	}
	const bounds = findShownBounds(grid);
	/* the diagonal reaches the far corner a little before the end, so every emoji shows while the arrival still plays */
	const reached = ((progress - 0.5) * 2) / SWEEP_SHARE;
	return grid.map((row, y) =>
		row.map((cell, x) =>
			(x - bounds.minX + (y - bounds.minY)) / bounds.span <= reached
				? cell
				: toShadowCell(cell, 1),
		),
	);
};
