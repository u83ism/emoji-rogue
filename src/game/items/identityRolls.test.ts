import { describe, expect, it } from "vitest";
import { toRng, toRngState } from "../../rng.ts";
import {
	FOUND_BONUS_ADJUSTMENT_MAX,
	FOUND_BONUS_ADJUSTMENT_MIN,
} from "../balance.ts";
import {
	buildFloorRing,
	drawWeightedKind,
	rollFoundBonus,
} from "./identityRolls.ts";

/* small consecutive seeds give nearly the same first draw (see rng.ts), so
 * spread them to sample the whole range */
const SEEDS = Array.from({ length: 40 }, (_, index) => (index + 1) * 70000);
const place = { x: 3, y: 4 };

describe("drawWeightedKind", () => {
	const stats = {
		common: { spawnWeight: 3 },
		rare: { spawnWeight: 1 },
		never: { spawnWeight: 0 },
	};
	const kinds = ["common", "rare", "never"] as const;

	it("never picks a weight-0 kind, and picks both weighted kinds across seeds", () => {
		const picked = new Set(
			SEEDS.map((seed) =>
				drawWeightedKind(toRng(toRngState(seed)), kinds, stats),
			),
		);
		expect(picked).toEqual(new Set(["common", "rare"]));
	});

	it("is deterministic for the same rng", () => {
		expect(drawWeightedKind(toRng(toRngState(9)), kinds, stats)).toBe(
			drawWeightedKind(toRng(toRngState(9)), kinds, stats),
		);
	});
});

describe("rollFoundBonus", () => {
	it("is plain with no curse or enchantment chance", () => {
		for (const seed of SEEDS) {
			expect(rollFoundBonus(toRng(toRngState(seed)), 0, 0)).toEqual({
				cursed: false,
				bonus: 0,
			});
		}
	});

	it("is always cursed, with a negative bonus, at a 100% curse chance", () => {
		for (const seed of SEEDS) {
			const { cursed, bonus } = rollFoundBonus(toRng(toRngState(seed)), 100, 0);
			expect(cursed).toBe(true);
			expect(-bonus).toBeGreaterThanOrEqual(FOUND_BONUS_ADJUSTMENT_MIN);
			expect(-bonus).toBeLessThanOrEqual(FOUND_BONUS_ADJUSTMENT_MAX);
		}
	});

	it("is always enchanted, uncursed, at a 100% enchantment chance", () => {
		for (const seed of SEEDS) {
			const { cursed, bonus } = rollFoundBonus(toRng(toRngState(seed)), 0, 100);
			expect(cursed).toBe(false);
			expect(bonus).toBeGreaterThanOrEqual(FOUND_BONUS_ADJUSTMENT_MIN);
			expect(bonus).toBeLessThanOrEqual(FOUND_BONUS_ADJUSTMENT_MAX);
		}
	});
});

describe("buildFloorRing", () => {
	it("curses only the aggravate monster and teleportation rings among plain rings", () => {
		const ring = (kind: Parameters<typeof buildFloorRing>[0]) =>
			buildFloorRing(kind, 1, place, toRng(toRngState(1)));
		expect(ring("teleportation-ring")).toMatchObject({
			identity: { cursed: true },
		});
		expect(ring("aggravate-monster-ring")).toMatchObject({
			identity: { cursed: true },
		});
		expect(ring("regeneration-ring")).toMatchObject({
			identity: { cursed: false },
		});
	});

	it("does not consume the rng for a plain ring", () => {
		const rng = toRng(toRngState(1));
		const before = rng.toState();
		buildFloorRing("stealth-ring", 1, place, rng);
		expect(rng.toState()).toEqual(before);
	});

	it("gives a valued ring -1 and a curse, or an uncursed +1/+2", () => {
		const bonuses = new Set<number>();
		for (const seed of SEEDS) {
			const ring = buildFloorRing(
				"protection-ring",
				7,
				place,
				toRng(toRngState(seed)),
			);
			if (!("identity" in ring) || !("bonus" in ring.identity)) {
				throw new Error("unreachable: a valued ring carries a bonus");
			}
			expect(ring).toMatchObject({ ...place, kind: "protection-ring" });
			expect(ring.identity.cursed).toBe(ring.identity.bonus === -1);
			bonuses.add(ring.identity.bonus);
		}
		expect(bonuses).toEqual(new Set([-1, 1, 2]));
	});
});
