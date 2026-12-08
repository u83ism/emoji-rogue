import { describe, expect, it } from "vitest";
import { rollItemAppearances } from "../../../game/items/appearances.ts";
import { toRng, toRngState } from "../../../rng.ts";
import {
	formatAppearanceName,
	formatUnidentifiedName,
} from "./appearanceNames.ts";

const appearances = rollItemAppearances(toRng(toRngState(7)));

describe("formatAppearanceName", () => {
	it("names each identifiable family by its look, as inv_name() does", () => {
		expect(formatAppearanceName("heal-potion", appearances)).toMatch(
			/^[a-z]+ potion$/,
		);
		expect(formatAppearanceName("teleport-scroll", appearances)).toMatch(
			/^scroll titled '[a-z ]+'$/,
		);
		expect(formatAppearanceName("regeneration-ring", appearances)).toMatch(
			/^[a-z ]+ ring$/,
		);
		expect(formatAppearanceName("slow-wand", appearances)).toMatch(
			/^[a-z ]+ (staff|wand)$/,
		);
	});

	it("is undefined for a kind that is always known", () => {
		expect(formatAppearanceName("food-ration", appearances)).toBeUndefined();
	});
});

describe("formatUnidentifiedName", () => {
	it("falls back to a generic name when no run's looks are given", () => {
		expect(formatUnidentifiedName("heal-potion", undefined)).toBe(
			"unknown potion",
		);
		expect(formatUnidentifiedName("regeneration-ring", undefined)).toBe("ring");
		expect(formatUnidentifiedName("slow-wand", undefined)).toBe("wand");
	});
});
