import {
	POTION_KIND_VALUES,
	RING_KIND_VALUES,
	SCROLL_KIND_VALUES,
	WAND_KIND_VALUES,
} from "../events.ts";
import {
	type ItemAppearances,
	POTION_COLOR_COUNT,
	RING_STONE_VALUES,
	SCROLL_SYLLABLE_COUNT,
	WAND_METAL_COUNT,
	WAND_WOOD_COUNT,
} from "../items/appearances.ts";
import { isNonNegativeInteger, isRecord } from "./primitives.ts";

// The save-file check for a run's rolled item appearances (appearances.ts).

/** An index map over `kinds`, every value an integer in 0..count-1. */
const isIndexRecord = (
	value: unknown,
	kinds: readonly string[],
	count: number,
): boolean =>
	isRecord(value) &&
	kinds.every((kind) => {
		const index = value[kind];
		return isNonNegativeInteger(index) && index < count;
	});

export const isAppearances = (value: unknown): value is ItemAppearances =>
	isRecord(value) &&
	isIndexRecord(value.potionColors, POTION_KIND_VALUES, POTION_COLOR_COUNT) &&
	isIndexRecord(value.ringStones, RING_KIND_VALUES, RING_STONE_VALUES.length) &&
	isIndexRecord(
		value.wandMaterials,
		WAND_KIND_VALUES,
		WAND_WOOD_COUNT + WAND_METAL_COUNT,
	) &&
	isRecord(value.scrollTitles) &&
	SCROLL_KIND_VALUES.every((kind) => {
		const title = (value.scrollTitles as Record<string, unknown>)[kind];
		return (
			Array.isArray(title) &&
			title.length > 0 &&
			title.every(
				(word) =>
					Array.isArray(word) &&
					word.length > 0 &&
					word.every(
						(syllable) =>
							isNonNegativeInteger(syllable) &&
							syllable < SCROLL_SYLLABLE_COUNT,
					),
			)
		);
	});
