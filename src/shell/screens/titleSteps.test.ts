import { describe, expect, it } from "vitest";
import type { ScreenKey } from "./screenTypes.js";
import {
	advanceSetup,
	advanceTitle,
	listTitleMenu,
	parseSeedText,
} from "./titleSteps.js";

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
			"license",
			"exit",
		]);
		expect(listTitleMenu(true)).toEqual([
			"new",
			"continue",
			"manual",
			"catalog",
			"license",
			"exit",
		]);
	});
});

describe("parseSeedText", () => {
	it("is a random seed when blank, the number when positive, rejected at 0", () => {
		expect(parseSeedText("")).toBeUndefined();
		expect(parseSeedText("42")).toBe(42);
		expect(parseSeedText("0")).toBeNull();
		expect(parseSeedText("000")).toBeNull();
	});
});

describe("advanceTitle", () => {
	it("moves the cursor with ↑↓ and j/k, stopping at the ends", () => {
		expect(
			advanceTitle(0, "", buildKey({ downArrow: true }), false).screen,
		).toEqual({ kind: "title", cursor: 1 });
		expect(advanceTitle(1, "k", buildKey(), false).screen).toEqual({
			kind: "title",
			cursor: 0,
		});
		expect(advanceTitle(0, "k", buildKey(), false).screen).toEqual({
			kind: "title",
			cursor: 0,
		});
		expect(advanceTitle(4, "j", buildKey(), false).screen).toEqual({
			kind: "title",
			cursor: 4,
		});
	});

	it("opens what Enter selects", () => {
		const enter = buildKey({ return: true });
		expect(advanceTitle(0, "", enter, false).screen.kind).toBe("setup");
		expect(advanceTitle(1, "", enter, true)).toEqual({
			screen: { kind: "playing" },
			effect: { type: "resume-run" },
		});
		expect(advanceTitle(1, "", enter, false).screen).toEqual({
			kind: "manual",
			page: 0,
			returnTo: "title",
		});
		expect(advanceTitle(2, "", enter, false).screen).toEqual({
			kind: "catalog-cover",
			cursor: 0,
			returnTo: "title",
		});
		expect(advanceTitle(3, "", enter, false).screen).toEqual({
			kind: "license",
			page: 0,
		});
		expect(advanceTitle(4, "", enter, false).effect).toEqual({
			type: "exit-app",
		});
	});
});

describe("advanceSetup", () => {
	it("types digits only, up to 15, and deletes with backspace", () => {
		expect(advanceSetup("4", "2", buildKey()).screen).toEqual({
			kind: "setup",
			seedText: "42",
			showsSeedError: false,
		});
		expect(advanceSetup("4", "x", buildKey()).screen).toMatchObject({
			seedText: "4",
		});
		expect(advanceSetup("9".repeat(15), "1", buildKey()).screen).toMatchObject({
			seedText: "9".repeat(15),
		});
		expect(
			advanceSetup("42", "", buildKey({ backspace: true })).screen,
		).toMatchObject({ seedText: "4" });
	});

	it("starts the run on Enter, with the seed or a random one", () => {
		const enter = buildKey({ return: true });
		expect(advanceSetup("42", "", enter)).toEqual({
			screen: { kind: "playing" },
			effect: { type: "start-run", seed: 42 },
		});
		expect(advanceSetup("", "", enter).effect).toEqual({
			type: "start-run",
			seed: undefined,
		});
	});

	it("rejects 0 and stays, and Esc goes back to the title", () => {
		expect(advanceSetup("0", "", buildKey({ return: true }))).toEqual({
			screen: { kind: "setup", seedText: "0", showsSeedError: true },
		});
		expect(advanceSetup("42", "", buildKey({ escape: true })).screen).toEqual({
			kind: "title",
			cursor: 0,
		});
	});
});
