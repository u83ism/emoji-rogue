import { describe, expect, it } from "vitest";
import { at } from "../../indexing.ts";
import { AMULET_FLOOR } from "../balance.ts";
import { buildDungeonGameState } from "../initialState.ts";
import { type EnemyView, resolveEnemyCell } from "./enemyCells.ts";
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

describe("resolveEnemyCell", () => {
	it("draws an enemy as its own glyph", () => {
		expect(resolveEnemyCell(enemy, plainSight)).toEqual(
			ENEMY_GLYPHS[enemy.kind],
		);
	});

	it("draws a disguised xeroc in sight as its disguise, out of sight as itself", () => {
		expect(resolveEnemyCell(xeroc, plainSight)).toEqual(GOLD_CELL);
		expect(resolveEnemyCell(xeroc, { ...plainSight, inSight: false })).toEqual(
			ENEMY_GLYPHS.xeroc,
		);
	});

	it("draws a hallucinated enemy as some enemy glyph, the same for the same turn", () => {
		const view = { ...plainSight, hallucinating: true, turnsOnCurrentFloor: 5 };
		const cell = resolveEnemyCell(enemy, view);
		expect(Object.values(ENEMY_GLYPHS)).toContainEqual(cell);
		expect(resolveEnemyCell(enemy, view)).toEqual(cell);
	});

	it("changes a hallucinated enemy's look from turn to turn", () => {
		const looks = new Set(
			Array.from({ length: 10 }, (_, turn) =>
				JSON.stringify(
					resolveEnemyCell(enemy, {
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
				resolveEnemyCell(xeroc, {
					...plainSight,
					hallucinating: true,
					turnsOnCurrentFloor: turn,
					floor: AMULET_FLOOR - 1,
				}),
			).not.toEqual(AMULET_CELL);
		}
	});
});
