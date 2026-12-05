import { describe, expect, it } from "vitest";
import { toRng, toRngState } from "../../rng.ts";
import {
	POTION_COLOR_COUNT,
	rollItemAppearances,
} from "../items/appearances.ts";
import { isAppearances } from "./appearanceCheck.ts";

const rolled = (): Record<string, unknown> =>
	JSON.parse(JSON.stringify(rollItemAppearances(toRng(toRngState(7)))));

describe("isAppearances", () => {
	it("accepts a rolled set of appearances after a JSON round-trip", () => {
		expect(isAppearances(rolled())).toBe(true);
	});

	it("rejects a non-record", () => {
		expect(isAppearances(null)).toBe(false);
	});

	it("rejects a potion color index out of range", () => {
		const appearances = rolled();
		const colors = { ...(appearances.potionColors as object) };
		const [firstKind] = Object.keys(colors);
		expect(
			isAppearances({
				...appearances,
				potionColors: { ...colors, [String(firstKind)]: POTION_COLOR_COUNT },
			}),
		).toBe(false);
	});

	it("rejects a scroll title with an empty word", () => {
		const appearances = rolled();
		const titles = { ...(appearances.scrollTitles as object) };
		const [firstKind] = Object.keys(titles);
		expect(
			isAppearances({
				...appearances,
				scrollTitles: { ...titles, [String(firstKind)]: [[]] },
			}),
		).toBe(false);
	});
});
