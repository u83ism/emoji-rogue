import { ENEMY_GLYPHS } from "../../../game/emoji/enemyGlyphs.ts";
import {
	AMULET_CELL,
	BLINDNESS_GLYPH,
	CONFUSION_GLYPH,
	DETECT_MONSTER_GLYPH,
	DOOR_CELL,
	FROZEN_GLYPH,
	GOLD_CELL,
	HALLUCINATION_GLYPH,
	ITEM_GLYPHS,
	MAGIC_CELL,
	PARALYSIS_GLYPH,
	PLAYER_CELL,
	STAIRS_CELL,
	TERRAIN_GLYPHS,
	TRAP_CELL,
} from "../../../game/emoji/glyphs.ts";
import { formatGlyphForTerminal } from "../../../renderer/index.ts";

// What the screen shows on arriving at a floor (2026-12-07, chosen by the
// human out of mock-ups in scripts/demo-floor-arrival.ts): the floor's name
// in a double frame fades in and out, then the map comes in. Display only —
// nothing here enters GameState, saves or replays.

const NAME_FADE_IN_MS = 300;
const NAME_HOLD_MS = 800;
const NAME_FADE_OUT_MS = 300;
const NAME_END_MS = NAME_FADE_IN_MS + NAME_HOLD_MS + NAME_FADE_OUT_MS;
const MAP_IN_MS = 700;

/** How long the whole arrival takes. */
export const FLOOR_ARRIVAL_MS = NAME_END_MS + MAP_IN_MS;

/** One moment of the arrival: the name `opacity` (0-1) lit, or the map `progress` (0-1) of the way in. */
export type FloorArrivalFrame =
	| { readonly kind: "name"; readonly opacity: number }
	| { readonly kind: "map"; readonly progress: number };

/** The arrival `elapsedMs` in, or undefined once it is over and the plain map is back. */
export const toFloorArrivalFrame = (
	elapsedMs: number,
): FloorArrivalFrame | undefined => {
	const elapsed = Math.max(0, elapsedMs);
	if (elapsed < NAME_FADE_IN_MS) {
		return { kind: "name", opacity: elapsed / NAME_FADE_IN_MS };
	}
	if (elapsed < NAME_FADE_IN_MS + NAME_HOLD_MS) {
		return { kind: "name", opacity: 1 };
	}
	if (elapsed < NAME_END_MS) {
		return {
			kind: "name",
			opacity: (NAME_END_MS - elapsed) / NAME_FADE_OUT_MS,
		};
	}
	if (elapsed < FLOOR_ARRIVAL_MS) {
		return { kind: "map", progress: (elapsed - NAME_END_MS) / MAP_IN_MS };
	}
	return undefined;
};

/**
 * Every emoji the game draws, to decorate the floor's name with (the
 * human's "any emoji the game uses"): terrain, the player, items, enemies
 * and the status glyphs. Left out: the plain floor square (too dull), and
 * the glyphs from Unicode 12.0 on that VS Code's terminal counts one column
 * wide — Ink would draw the frame's right edge a column off. The map's
 * table of those misses the status chips' 🪽 (15.0), so the whole block
 * from U+1FA70, where every glyph is 12.0 or newer, is left out too.
 */
export const FLOOR_DECORATION_GLYPHS: readonly string[] = [
	...new Set([
		...Object.values(TERRAIN_GLYPHS).map((cell) => cell.glyph),
		PLAYER_CELL.glyph,
		STAIRS_CELL.glyph,
		TRAP_CELL.glyph,
		DOOR_CELL.glyph,
		MAGIC_CELL.glyph,
		AMULET_CELL.glyph,
		GOLD_CELL.glyph,
		...Object.values(ITEM_GLYPHS).map((cell) => cell.glyph),
		...Object.values(ENEMY_GLYPHS).map((cell) => cell.glyph),
		CONFUSION_GLYPH,
		BLINDNESS_GLYPH,
		PARALYSIS_GLYPH,
		FROZEN_GLYPH,
		DETECT_MONSTER_GLYPH,
		HALLUCINATION_GLYPH,
	]),
].filter(
	(glyph) =>
		[...glyph].length === 1 &&
		glyph !== TERRAIN_GLYPHS[0]?.glyph &&
		formatGlyphForTerminal(glyph, "vscode") === glyph &&
		(glyph.codePointAt(0) ?? 0) < 0x1fa70,
);

/**
 * The emoji either side of the floor's name: a different one floor to floor,
 * yet the same every time the same run reaches the same floor (a replay
 * shows what the run showed). Worked out from the seed and the floor by a
 * fixed hash — not the game's RNG, which this must never draw from.
 */
export const pickFloorDecoration = (seed: number, floor: number): string => {
	let hash = Math.imul(seed ^ Math.imul(floor, 0x9e3779b1), 0x85ebca6b);
	hash ^= hash >>> 13;
	hash = Math.imul(hash, 0xc2b2ae35);
	hash ^= hash >>> 16;
	const glyphs = FLOOR_DECORATION_GLYPHS;
	return glyphs[(hash >>> 0) % glyphs.length] ?? STAIRS_CELL.glyph;
};
