import { describe, expect, it } from "vitest";
import { stepUniform, toRngState } from "../../../rng.ts";
import { buildArenaGameState } from "../../initialState.ts";
import { deriveNextTurnState } from "../../nextTurnState.ts";
import type { Enemy, Item } from "../../state.ts";
import { deriveUsePolymorphWandState } from "./polymorphWand.ts";

const potion: Item = { x: 0, y: 0, kind: "heal-potion" };
const zombie: Enemy = {
	x: 7,
	y: 1,
	kind: "zombie",
	hp: 5,
	maxHp: 5,
	awake: true,
	speed: "normal",
	held: false,
	carried: [potion],
	mean: true,
	gazeUsed: false,
	confused: false,
	invisible: false,
	cancelled: false,
};

describe("deriveUsePolymorphWandState", () => {
	it("rebirths the monster its bolt meets as some kind, asleep, keeping its place and pack", () => {
		const kinds = new Set<string>();
		let rng = toRngState(1);
		for (let i = 0; i < 60; i++) {
			const state = { ...buildArenaGameState(9, 3, 1), rng, enemies: [zombie] };
			const next = deriveUsePolymorphWandState(state, "east");
			const reborn = next.enemies[0];
			expect(reborn).toMatchObject({
				x: 7,
				y: 1,
				awake: false,
				carried: [potion],
			});
			kinds.add(reborn?.kind ?? "");
			rng = stepUniform(rng).state;
		}
		expect(kinds.size).toBeGreaterThan(10);
	});

	it("says nothing, and is named only when the new monster is seen", () => {
		const arena = buildArenaGameState(9, 3, 1);
		const zap = (dark: boolean) =>
			deriveNextTurnState(
				{
					...arena,
					rooms: arena.rooms.map((room) => ({ ...room, dark })),
					enemies: [zombie],
					inventory: [
						{ itemId: 1, kind: "polymorph-wand" as const, charges: 5 },
					],
				},
				{ type: "use-item", payload: { itemId: 1, direction: "east" } },
			);
		/* the reborn monster sleeps, so the turn adds nothing to the log */
		const lit = zap(false);
		expect(lit.events).toEqual([]);
		expect(lit.identifiedItemKinds).toContain("polymorph-wand");
		/* in a dark room the monster three tiles off stays unseen */
		expect(zap(true).identifiedItemKinds).not.toContain("polymorph-wand");
	});
});
