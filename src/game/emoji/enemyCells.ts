import type { Cell } from "../../renderer/index.ts";
import { AMULET_FLOOR } from "../balance.ts";
import {
	XEROC_DISGUISES,
	type XerocDisguise,
} from "../enemies/abilities/xerocDisguise.ts";
import {
	pickHallucinated,
	pickHallucinatedEnemyKind,
} from "../enemies/hallucination.ts";
import type { Enemy } from "../state.ts";
import { ENEMY_GLYPHS } from "./enemyGlyphs.ts";
import { AMULET_CELL, GOLD_CELL, ITEM_GLYPHS, STAIRS_CELL } from "./glyphs.ts";

// How one enemy looks on the map — its glyph, a xeroc's disguise, a
// hallucination's decoy — split out of frame.ts once the traps of
// milestone 119 pushed that file past the 200-line structure-lint limit.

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
export const toEnemyCell = (enemy: Enemy, view: EnemyView): Cell => {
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
		? ENEMY_GLYPHS[pickHallucinatedEnemyKind(enemy, view.turnsOnCurrentFloor)]
		: ENEMY_GLYPHS[enemy.kind];
};
