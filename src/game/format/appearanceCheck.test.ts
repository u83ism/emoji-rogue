import { describe, expect, it } from "vitest";
import { toRng, toRngState } from "../../rng.ts";
import {
	POTION_COLOR_COUNT,
	rollItemAppearances,
} from "../items/appearances.ts";
import { checkItemNicknames, isAppearances } from "./appearanceCheck.ts";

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

describe("checkItemNicknames", () => {
	it("accepts kinds with a hidden name, each named once", () => {
		const nicknames = [
			{ kind: "heal-potion", nickname: "たぶん回復" },
			{ kind: "slow-wand", nickname: "?" },
		];
		expect(checkItemNicknames(nicknames)).toEqual({
			ok: true,
			value: nicknames,
		});
	});

	it("rejects a kind with no hidden name, a blank name and a kind named twice", () => {
		for (const nicknames of [
			[{ kind: "food-ration", nickname: "A" }],
			[{ kind: "heal-potion", nickname: " " }],
			[{ kind: "heal-potion", nickname: 3 }],
			[
				{ kind: "heal-potion", nickname: "A" },
				{ kind: "heal-potion", nickname: "B" },
			],
		]) {
			expect(checkItemNicknames(nicknames).ok).toBe(false);
		}
	});
});
