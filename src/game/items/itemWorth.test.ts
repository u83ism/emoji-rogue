import { describe, expect, it } from "vitest";
import type { HeldItem } from "../state.js";
import { calculateItemWorth } from "./itemWorth.js";

describe("calculateItemWorth", () => {
	it("prices a weapon by 3 × its pluses plus its count, never below 0", () => {
		const mace = (hitBonus: number, damageBonus: number): HeldItem => ({
			itemId: 1,
			kind: "weapon",
			weaponKind: "mace",
			equipped: true,
			cursed: false,
			hitBonus,
			damageBonus,
			quantity: 1,
		});
		expect(calculateItemWorth(mace(1, 1), [])).toBe(8 * (3 * 2 + 1));
		expect(calculateItemWorth(mace(-3, 0), [])).toBe(0);
	});

	it("prices an armor by how far its armor class sits below 9 and below its kind's own", () => {
		const ringMail: HeldItem = {
			itemId: 1,
			kind: "armor",
			armorKind: "ring-mail",
			equipped: true,
			cursed: false,
			defenseBonus: 1,
			rustProtected: false,
		};
		/* armor class 7 - 1 = 6 */
		expect(calculateItemWorth(ringMail, [])).toBe(25 + 3 * 100 + 10);
	});

	it("adds 20 per charge left to a wand — before halving an unidentified one", () => {
		const wand = { itemId: 1, kind: "slow-wand" as const, charges: 3 };
		expect(calculateItemWorth(wand, ["slow-wand"])).toBe(350 + 60);
		expect(calculateItemWorth(wand, [])).toBe(Math.floor((350 + 60) / 2));
	});

	it("halves an identifiable kind while it is still unidentified", () => {
		const ring: HeldItem = {
			itemId: 1,
			kind: "stealth-ring",
			equipped: false,
			cursed: false,
		};
		expect(calculateItemWorth(ring, [])).toBe(235);
		expect(calculateItemWorth(ring, ["stealth-ring"])).toBe(470);
		expect(calculateItemWorth({ itemId: 2, kind: "poison-potion" }, [])).toBe(
			2,
		);
	});
});
