import { describe, expect, it } from "vitest";
import { createRng } from "../../rng.ts";
import {
	POTION_COLOR_COUNT,
	RING_STONE_VALUES,
	rollItemAppearances,
	SCROLL_SYLLABLE_COUNT,
	WAND_METAL_COUNT,
	WAND_WOOD_COUNT,
} from "./appearances.ts";

const SEEDS = [1, 2, 3, 42, 1000];

const expectDistinctWithin = (
	indices: readonly number[],
	count: number,
): void => {
	expect(new Set(indices).size).toBe(indices.length);
	for (const index of indices) {
		expect(index).toBeGreaterThanOrEqual(0);
		expect(index).toBeLessThan(count);
	}
};

describe("rollItemAppearances", () => {
	it("is deterministic for the same seed", () => {
		expect(rollItemAppearances(createRng(5))).toEqual(
			rollItemAppearances(createRng(5)),
		);
	});

	it("gives every potion, ring and wand kind its own color, stone or material", () => {
		for (const seed of SEEDS) {
			const appearances = rollItemAppearances(createRng(seed));
			expectDistinctWithin(
				Object.values(appearances.potionColors),
				POTION_COLOR_COUNT,
			);
			expectDistinctWithin(
				Object.values(appearances.ringStones),
				RING_STONE_VALUES.length,
			);
			expectDistinctWithin(
				Object.values(appearances.wandMaterials),
				WAND_WOOD_COUNT + WAND_METAL_COUNT,
			);
		}
	});

	it("titles every scroll with 2-4 words of 1-3 known syllables", () => {
		for (const seed of SEEDS) {
			for (const title of Object.values(
				rollItemAppearances(createRng(seed)).scrollTitles,
			)) {
				expect(title.length).toBeGreaterThanOrEqual(2);
				expect(title.length).toBeLessThanOrEqual(4);
				for (const word of title) {
					expect(word.length).toBeGreaterThanOrEqual(1);
					expect(word.length).toBeLessThanOrEqual(3);
					for (const syllable of word) {
						expect(syllable).toBeLessThan(SCROLL_SYLLABLE_COUNT);
					}
				}
			}
		}
	});
});
