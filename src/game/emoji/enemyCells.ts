import type { Cell } from "../../renderer/index.js";
import { AMULET_FLOOR } from "../balance.js";
import {
	XEROC_DISGUISES,
	type XerocDisguise,
} from "../enemies/abilities/xerocDisguise.js";
import type { Enemy } from "../state.js";
import { ENEMY_GLYPHS } from "./enemyGlyphs.js";
import { AMULET_CELL, GOLD_CELL, ITEM_GLYPHS, STAIRS_CELL } from "./glyphs.js";

// How one enemy looks on the map — its glyph, a xeroc's disguise, a
// hallucination's decoy — split out of frame.ts once the traps of
// milestone 119 pushed that file past the 200-line structure-lint limit.

/** Fixed iteration order (object literal insertion order) — deterministic across calls. */
const ENEMY_GLYPH_VALUES: readonly Cell[] = Object.values(ENEMY_GLYPHS);

/**
 * What `enemy` is drawn as while hallucinating: a deterministic
 * pseudo-random pick from `choices`, derived from the enemy's
 * position and turnsOnCurrentFloor rather than Math.random() — buildFrameGrid
 * must stay a pure function of state, so "looks different each render" comes
 * from turnsOnCurrentFloor changing every turn, not from actual randomness.
 * Real kind/hp/behavior are untouched; this only ever affects what gets drawn.
 */
const pickHallucinated = <T>(
	enemy: Enemy,
	turnsOnCurrentFloor: number,
	choices: readonly T[],
): T => {
	const index =
		(enemy.x * 7 + enemy.y * 13 + turnsOnCurrentFloor) % choices.length;
	const choice = choices[index];
	if (choice === undefined) {
		throw new Error("unreachable: index is derived modulo choices.length");
	}
	return choice;
};

/** The things a hallucinated disguise is drawn from on `floor` — rnd_thing()'s, the amulet only from AMULET_FLOOR down. */
const listDisguisesOn = (floor: number): readonly XerocDisguise[] =>
	floor >= AMULET_FLOOR
		? XEROC_DISGUISES
		: XEROC_DISGUISES.filter((thing) => thing !== "amulet");

/** How each xeroc disguise draws — the item category's own glyph, the staircase or the amulet. */
const DISGUISE_CELLS: Readonly<Record<XerocDisguise, Cell>> = {
	potion: ITEM_GLYPHS["heal-potion"],
	scroll: ITEM_GLYPHS["teleport-scroll"],
	ring: ITEM_GLYPHS["regeneration-ring"],
	wand: ITEM_GLYPHS["slow-wand"],
	food: ITEM_GLYPHS["food-ration"],
	weapon: ITEM_GLYPHS.weapon,
	armor: ITEM_GLYPHS.armor,
	stairs: STAIRS_CELL,
	gold: GOLD_CELL,
	amulet: AMULET_CELL,
};

/** What the frame knows about how the player sees one enemy. */
export type EnemyView = {
	readonly inSight: boolean;
	readonly hallucinating: boolean;
	readonly turnsOnCurrentFloor: number;
	readonly floor: number;
};

/**
 * A disguised xeroc in sight draws as its disguise — while hallucinating, a
 * different thing every turn rather than a monster, as original Rogue's
 * visuals() draws rnd_thing() for it. Any other enemy draws as the
 * hallucinated decoy or its real glyph. One shown only by detection (out of
 * sight) draws its real form, as turn_see() and chase.c draw t_type, not
 * t_disguise.
 */
export const resolveEnemyCell = (enemy: Enemy, view: EnemyView): Cell => {
	if (enemy.disguise !== undefined && view.inSight) {
		const disguise = view.hallucinating
			? pickHallucinated(
					enemy,
					view.turnsOnCurrentFloor,
					listDisguisesOn(view.floor),
				)
			: enemy.disguise;
		return DISGUISE_CELLS[disguise];
	}
	return view.hallucinating
		? pickHallucinated(enemy, view.turnsOnCurrentFloor, ENEMY_GLYPH_VALUES)
		: ENEMY_GLYPHS[enemy.kind];
};
