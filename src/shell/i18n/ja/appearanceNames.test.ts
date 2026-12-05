import { describe, expect, it } from "vitest";
import {
	POTION_KIND_VALUES,
	SCROLL_KIND_VALUES,
} from "../../../game/events.ts";
import { rollItemAppearances } from "../../../game/items/appearances.ts";
import { toRng, toRngState } from "../../../rng.ts";
import {
	formatAppearanceName,
	formatUnidentifiedName,
} from "./appearanceNames.ts";

const appearances = rollItemAppearances(toRng(toRngState(7)));

describe("formatAppearanceName", () => {
	it("names each identifiable family by its look", () => {
		expect(formatAppearanceName("heal-potion", appearances)).toMatch(
			/^.+の薬$/,
		);
		expect(formatAppearanceName("teleport-scroll", appearances)).toMatch(
			/^『.+』と書かれた巻物$/,
		);
		expect(formatAppearanceName("regeneration-ring", appearances)).toMatch(
			/^.+の指輪$/,
		);
		expect(formatAppearanceName("slow-wand", appearances)).toMatch(/^.+の杖$/);
	});

	it("never falls back to the placeholder for a rolled appearance", () => {
		for (const kind of [...POTION_KIND_VALUES, ...SCROLL_KIND_VALUES]) {
			expect(formatAppearanceName(kind, appearances)).not.toContain("?");
		}
	});

	it("gives two potions of one run different colors", () => {
		const names = POTION_KIND_VALUES.map((kind) =>
			formatAppearanceName(kind, appearances),
		);
		expect(new Set(names).size).toBe(names.length);
	});

	it("is undefined for a kind that is always known", () => {
		expect(formatAppearanceName("food-ration", appearances)).toBeUndefined();
		expect(formatAppearanceName("weapon", appearances)).toBeUndefined();
	});
});

describe("formatUnidentifiedName", () => {
	it("uses the run's look when appearances are given", () => {
		expect(formatUnidentifiedName("heal-potion", appearances)).toBe(
			formatAppearanceName("heal-potion", appearances),
		);
	});

	it("falls back to a generic name per family without appearances", () => {
		expect(formatUnidentifiedName("heal-potion", undefined)).toBe("未鑑定の薬");
		expect(formatUnidentifiedName("regeneration-ring", undefined)).toBe("指輪");
		expect(formatUnidentifiedName("teleport-scroll", undefined)).toBe("巻物");
		expect(formatUnidentifiedName("slow-wand", undefined)).toBe("杖");
	});
});
