import { describe, expect, it } from "vitest";
import type { ScreenKey } from "./screenTypes.js";
import { advanceTitle, listTitleMenu } from "./titleSteps.js";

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
		expect(listTitleMenu(false)).toEqual([
			"new",
			"manual",
			"catalog",
			"ranking",
			"license",
			"exit",
		]);
		expect(listTitleMenu(true)).toEqual([
			"new",
			"continue",
			"manual",
			"catalog",
			"ranking",
			"license",
			"exit",
		]);
	});
});

describe("advanceTitle", () => {
	it("moves the cursor with ↑↓ and j/k, stopping at the ends", () => {
		expect(
			advanceTitle(0, "", buildKey({ downArrow: true }), false, undefined)
				.screen,
		).toEqual({ kind: "title", cursor: 1 });
		expect(advanceTitle(1, "k", buildKey(), false, undefined).screen).toEqual({
			kind: "title",
			cursor: 0,
		});
		expect(advanceTitle(0, "k", buildKey(), false, undefined).screen).toEqual({
			kind: "title",
			cursor: 0,
		});
		expect(advanceTitle(5, "j", buildKey(), false, undefined).screen).toEqual({
			kind: "title",
			cursor: 5,
		});
	});

	it("opens what Enter selects", () => {
		const enter = buildKey({ return: true });
		expect(advanceTitle(0, "", enter, false, "ゆうやみ").screen).toEqual({
			kind: "setup",
			nameText: "ゆうやみ",
			seedText: "",
			field: "name",
			showsSeedError: false,
		});
		expect(advanceTitle(1, "", enter, true, undefined)).toEqual({
			screen: { kind: "playing" },
			effect: { type: "resume-run" },
		});
		expect(advanceTitle(1, "", enter, false, undefined).screen).toEqual({
			kind: "manual",
			page: 0,
			returnTo: "title",
		});
		expect(advanceTitle(2, "", enter, false, undefined).screen).toEqual({
			kind: "catalog-cover",
			cursor: 0,
			returnTo: "title",
		});
		expect(advanceTitle(3, "", enter, false, undefined).screen).toEqual({
			kind: "ranking",
			afterRun: false,
		});
		expect(advanceTitle(4, "", enter, false, undefined).screen).toEqual({
			kind: "license",
			page: 0,
		});
		expect(advanceTitle(5, "", enter, false, undefined).effect).toEqual({
			type: "exit-app",
		});
	});
});
