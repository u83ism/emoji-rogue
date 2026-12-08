import { describe, expect, it } from "vitest";
import type { ScreenKey } from "../screenTypes.ts";
import { listTitleMenu, toTitleStep } from "./titleSteps.ts";

const buildKey = (overrides: Partial<ScreenKey> = {}): ScreenKey => ({
	upArrow: false,
	downArrow: false,
	leftArrow: false,
	rightArrow: false,
	return: false,
	escape: false,
	backspace: false,
	delete: false,
	...overrides,
});

describe("listTitleMenu", () => {
	it("offers つづきから only while a save exists", () => {
		expect(listTitleMenu(false, false)).toEqual([
			"new",
			"manual",
			"catalog",
			"ranking",
			"language",
			"license",
			"exit",
		]);
		expect(listTitleMenu(true, false)).toEqual([
			"new",
			"continue",
			"manual",
			"catalog",
			"ranking",
			"language",
			"license",
			"exit",
		]);
	});

	it("offers リプレイ only while a replay exists, after the ranking", () => {
		expect(listTitleMenu(false, true)).toEqual([
			"new",
			"manual",
			"catalog",
			"ranking",
			"replay",
			"language",
			"license",
			"exit",
		]);
	});
});

describe("toTitleStep", () => {
	it("moves the cursor with the number pad's 8 and 2 too", () => {
		expect(
			toTitleStep(0, "2", buildKey(), false, false, undefined, "ja").screen,
		).toEqual({ kind: "title", cursor: 1 });
		expect(
			toTitleStep(1, "8", buildKey(), false, false, undefined, "ja").screen,
		).toEqual({ kind: "title", cursor: 0 });
	});

	it("moves the cursor with ↑↓ and j/k, stopping at the ends", () => {
		expect(
			toTitleStep(
				0,
				"",
				buildKey({ downArrow: true }),
				false,
				false,
				undefined,
				"ja",
			).screen,
		).toEqual({ kind: "title", cursor: 1 });
		expect(
			toTitleStep(1, "k", buildKey(), false, false, undefined, "ja").screen,
		).toEqual({
			kind: "title",
			cursor: 0,
		});
		expect(
			toTitleStep(0, "k", buildKey(), false, false, undefined, "ja").screen,
		).toEqual({
			kind: "title",
			cursor: 0,
		});
		expect(
			toTitleStep(6, "j", buildKey(), false, false, undefined, "ja").screen,
		).toEqual({
			kind: "title",
			cursor: 6,
		});
	});

	it("opens what Enter selects", () => {
		const enter = buildKey({ return: true });
		expect(
			toTitleStep(0, "", enter, false, false, "ゆうやみ", "ja").screen,
		).toEqual({
			kind: "setup",
			nameText: "ゆうやみ",
			seedText: "",
			field: "name",
			showsSeedError: false,
		});
		expect(toTitleStep(1, "", enter, true, false, undefined, "ja")).toEqual({
			screen: { kind: "playing" },
			effect: { type: "resume-run" },
		});
		expect(
			toTitleStep(1, "", enter, false, false, undefined, "ja").screen,
		).toEqual({
			kind: "manual",
			page: 0,
			returnTo: "title",
		});
		expect(
			toTitleStep(2, "", enter, false, false, undefined, "ja").screen,
		).toEqual({
			kind: "catalog-cover",
			cursor: 0,
			returnTo: "title",
		});
		expect(
			toTitleStep(3, "", enter, false, false, undefined, "ja").screen,
		).toEqual({
			kind: "ranking",
			afterRun: false,
		});
		expect(
			toTitleStep(4, "", enter, false, false, undefined, "en").screen,
		).toEqual({
			kind: "language",
			cursor: 1,
		});
		expect(
			toTitleStep(5, "", enter, false, false, undefined, "ja").screen,
		).toEqual({
			kind: "license",
			page: 0,
		});
		expect(
			toTitleStep(6, "", enter, false, false, undefined, "ja").effect,
		).toEqual({
			type: "exit-app",
		});
		expect(toTitleStep(4, "", enter, false, true, undefined, "ja")).toEqual({
			screen: { kind: "replay" },
		});
	});
});
