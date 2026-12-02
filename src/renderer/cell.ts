/**
 * One logical grid cell: a single glyph (never pre-widened — width handling
 * is entirely the renderer's job, not the glyph's) with optional colors.
 * Every cell is 2 terminal columns wide by design-time decision
 * (docs/design.md): emoji width is never measured at runtime.
 */
export interface Cell {
	readonly glyph: string;
	// `| undefined` (not just `?`) so callers may write `fg: undefined`
	// explicitly under exactOptionalPropertyTypes, matching how game/emoji/frame.ts
	// sets both fields on the cells it builds.
	readonly fg?: string | undefined;
	readonly bg?: string | undefined;
}

/** The cell to draw for each raw terrain value (0 = floor, 1 = wall). */
export type TileGlyphs = Readonly<Record<number, Cell>>;
