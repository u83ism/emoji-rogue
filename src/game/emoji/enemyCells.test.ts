import { describe, expect, it } from "vitest";
import { at } from "../../indexing.ts";
import { AMULET_FLOOR } from "../balance.ts";
import { pickHallucinatedEnemyKind } from "../enemies/hallucination.ts";
import { buildDungeonGameState } from "../initialState.ts";
import { type EnemyView, toEnemyCell } from "./enemyCells.ts";
import { ENEMY_GLYPHS } from "./enemyGlyphs.ts";
import { AMULET_CELL, GOLD_CELL } from "./glyphs.ts";

const enemy = at(buildDungeonGameState(80, 24, 3).enemies, 0);
const xeroc = { ...enemy, kind: "xeroc" as const, disguise: "gold" as const };
const plainSight: EnemyView = {
	inSight: true,
	hallucinating: false,
	turnsOnCurrentFloor: 0,
	floor: 1,
};

describe("toEnemyCell", () => {
	it("draws an enemy as its own glyph", () => {
		expect(toEnemyCell(enemy, plainSight)).toEqual(ENEMY_GLYPHS[enemy.kind]);
	});

	it("draws a disguised xeroc in sight as its disguise, out of sight as itself", () => {
		expect(toEnemyCell(xeroc, plainSight)).toEqual(GOLD_CELL);
		expect(toEnemyCell(xeroc, { ...plainSight, inSight: false })).toEqual(
			ENEMY_GLYPHS.xeroc,
		);
	});

	it("draws a hallucinated enemy as some enemy glyph, the same for the same turn", () => {
		const view = { ...plainSight, hallucinating: true, turnsOnCurrentFloor: 5 };
		const cell = toEnemyCell(enemy, view);
		expect(Object.values(ENEMY_GLYPHS)).toContainEqual(cell);
		expect(toEnemyCell(enemy, view)).toEqual(cell);
		/* the same false monster the log names it by (vision.ts's toEnemyName) */
		expect(cell).toEqual(ENEMY_GLYPHS[pickHallucinatedEnemyKind(enemy, 5)]);
	});

	it("changes a hallucinated enemy's look from turn to turn", () => {
		const looks = new Set(
			Array.from({ length: 10 }, (_, turn) =>
				JSON.stringify(
					toEnemyCell(enemy, {
						...plainSight,
						hallucinating: true,
						turnsOnCurrentFloor: turn,
					}),
				),
			),
		);
		expect(looks.size).toBeGreaterThan(1);
	});

	it("never shows a hallucinated xeroc as the amulet above the amulet's floor", () => {
		for (let turn = 0; turn < 50; turn++) {
			expect(
				toEnemyCell(xeroc, {
					...plainSight,
					hallucinating: true,
					turnsOnCurrentFloor: turn,
					floor: AMULET_FLOOR - 1,
				}),
			).not.toEqual(AMULET_CELL);
		}
	});
});
