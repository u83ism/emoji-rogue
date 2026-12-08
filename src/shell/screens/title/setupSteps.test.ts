import { describe, expect, it } from "vitest";
import type { ScreenKey } from "../screenTypes.ts";
import {
	buildSetupScreen,
	normalizePlayerName,
	parseSeedText,
	type SetupScreen,
	toSetupStep,
} from "./setupSteps.ts";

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

const buildSetup = (overrides: Partial<SetupScreen> = {}): SetupScreen => ({
	kind: "setup",
	nameText: "",
	seedText: "",
	field: "name",
	showsSeedError: false,
	...overrides,
});

describe("buildSetupScreen", () => {
	it("offers last time's name, with the cursor on it", () => {
		expect(buildSetupScreen("ゆうやみ")).toEqual(
			buildSetup({ nameText: "ゆうやみ" }),
		);
		expect(buildSetupScreen(undefined)).toEqual(buildSetup());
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

describe("normalizePlayerName", () => {
	it("trims the name and falls back to 名無し when blank", () => {
		expect(normalizePlayerName("  ゆうやみ ", "名無し")).toBe("ゆうやみ");
		expect(normalizePlayerName("   ", "名無し")).toBe("名無し");
	});
});

describe("toSetupStep on the name", () => {
	it("types any text, Japanese too, up to 16 columns, and deletes with backspace", () => {
		expect(
			toSetupStep(
				buildSetup({ nameText: "ゆう" }),
				"やみ",
				buildKey(),
				"名無し",
			).screen,
		).toMatchObject({ nameText: "ゆうやみ" });
		expect(
			toSetupStep(buildSetup({ nameText: "j" }), "k", buildKey(), "名無し")
				.screen,
		).toMatchObject({ nameText: "jk" });
		expect(
			toSetupStep(
				buildSetup({ nameText: "あいうえおかきく" }),
				"け",
				buildKey(),
				"名無し",
			).screen,
		).toMatchObject({ nameText: "あいうえおかきく" });
		expect(
			toSetupStep(
				buildSetup({ nameText: "ゆうやみ" }),
				"",
				buildKey({ backspace: true }),
				"名無し",
			).screen,
		).toMatchObject({ nameText: "ゆうや" });
	});

	it("ignores control characters such as Tab", () => {
		expect(
			toSetupStep(buildSetup({ nameText: "a" }), "\u0001", buildKey(), "名無し")
				.screen,
		).toMatchObject({ nameText: "a" });
	});

	it("takes a pasted name, its line break left out", () => {
		expect(
			toSetupStep(buildSetup(), "ゆうやみ\r\n", buildKey(), "名無し").screen,
		).toMatchObject({ nameText: "ゆうやみ" });
	});

	it("moves to the seed with ↑↓ or Tab", () => {
		expect(
			toSetupStep(buildSetup(), "", buildKey({ downArrow: true }), "名無し")
				.screen,
		).toMatchObject({ field: "seed" });
		expect(
			toSetupStep(
				buildSetup({ field: "seed" }),
				"\t",
				buildKey({ tab: true }),
				"名無し",
			).screen,
		).toMatchObject({ field: "name" });
	});
});

describe("toSetupStep on the seed", () => {
	const onSeed = (seedText: string): SetupScreen =>
		buildSetup({ field: "seed", seedText });

	it("types digits only, up to 15, and deletes with backspace", () => {
		expect(toSetupStep(onSeed("4"), "2", buildKey(), "名無し").screen).toEqual(
			onSeed("42"),
		);
		expect(
			toSetupStep(onSeed("4"), "x", buildKey(), "名無し").screen,
		).toMatchObject({
			seedText: "4",
		});
		expect(
			toSetupStep(onSeed("9".repeat(15)), "1", buildKey(), "名無し").screen,
		).toMatchObject({ seedText: "9".repeat(15) });
		expect(
			toSetupStep(onSeed("42"), "", buildKey({ backspace: true }), "名無し")
				.screen,
		).toMatchObject({ seedText: "4" });
	});

	it("takes the digits of a paste, the whole of it or none", () => {
		expect(
			toSetupStep(
				onSeed(""),
				"この冒険のシード: 1764729600000\r\n",
				buildKey(),
				"名無し",
			).screen,
		).toMatchObject({ seedText: "1764729600000" });
		expect(
			toSetupStep(onSeed("1"), "23", buildKey(), "名無し").screen,
		).toMatchObject({
			seedText: "123",
		});
		/* cut short, it would be another seed: past 15 digits nothing is typed */
		expect(
			toSetupStep(onSeed("12"), "9".repeat(14), buildKey(), "名無し").screen,
		).toMatchObject({ seedText: "12" });
	});
});

describe("toSetupStep on Enter and Esc", () => {
	const enter = buildKey({ return: true });

	it("sets off with the seed and the name, 名無し when it is blank", () => {
		expect(
			toSetupStep(
				buildSetup({ nameText: "ゆうやみ", seedText: "42" }),
				"",
				enter,
				"名無し",
			),
		).toEqual({
			screen: { kind: "playing" },
			effect: { type: "start-run", seed: 42, playerName: "ゆうやみ" },
		});
		expect(toSetupStep(buildSetup(), "", enter, "名無し").effect).toEqual({
			type: "start-run",
			seed: undefined,
			playerName: "名無し",
		});
	});

	it("rejects a seed of 0 with the cursor on the seed, and Esc goes back to the title", () => {
		expect(
			toSetupStep(buildSetup({ seedText: "0" }), "", enter, "名無し"),
		).toEqual({
			screen: buildSetup({
				seedText: "0",
				field: "seed",
				showsSeedError: true,
			}),
		});
		expect(
			toSetupStep(buildSetup(), "", buildKey({ escape: true }), "名無し")
				.screen,
		).toEqual({ kind: "title", cursor: 0 });
	});
});
