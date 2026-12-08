import { describe, expect, it } from "vitest";
import { rollItemAppearances } from "../../../game/items/appearances.ts";
import { toRng, toRngState } from "../../../rng.ts";
import {
	formatAppearanceName,
	formatUnidentifiedName,
} from "./appearanceNames.ts";

const appearances = rollItemAppearances(toRng(toRngState(7)));

describe("formatAppearanceName", () => {
	it("names each identifiable family by its look", () => {
		expect(formatAppearanceName("heal-potion", appearances)).toMatch(/藥水$/);
		expect(formatAppearanceName("teleport-scroll", appearances)).toMatch(
			/^寫著「[a-z ]+」的捲軸$/,
		);
		expect(formatAppearanceName("regeneration-ring", appearances)).toMatch(
			/戒指$/,
		);
		expect(formatAppearanceName("slow-wand", appearances)).toMatch(/魔杖$/);
	});
});

describe("formatUnidentifiedName", () => {
	it("falls back to a generic name when no run's looks are given", () => {
		expect(formatUnidentifiedName("heal-potion", undefined)).toBe(
			"未鑑定的藥水",
		);
		expect(formatUnidentifiedName("slow-wand", undefined)).toBe("魔杖");
	});
});
