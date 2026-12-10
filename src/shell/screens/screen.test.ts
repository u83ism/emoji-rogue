import { describe, expect, it } from "vitest";
import { toScreenStep } from "./screen.ts";
import type { ScreenContext, ScreenKey } from "./screenTypes.ts";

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

const context: ScreenContext = {
	hasSave: false,
	hasReplay: false,
	lastPlayerName: undefined,
	defaultPlayerName: "名無し",
	language: "ja",
	manualPageCount: 2,
	catalogPageCount: 6,
	licensePageCount: 3,
	gameEndPageCount: 2,
	catalogSectionStarts: [0, 2, 5],
};

describe("toScreenStep while watching a replay", () => {
	const replay = { kind: "replay" } as const;

	it("goes back to the title on Esc or q", () => {
		expect(
			toScreenStep(replay, "", buildKey({ escape: true }), context),
		).toEqual({ screen: { kind: "title", cursor: 0 } });
		expect(toScreenStep(replay, "q", buildKey(), context)).toEqual({
			screen: { kind: "title", cursor: 0 },
		});
	});

	it("keeps any other key from reaching the game", () => {
		expect(toScreenStep(replay, " ", buildKey(), context)).toEqual({
			screen: replay,
		});
	});
});

describe("toScreenStep while playing", () => {
	const playing = { kind: "playing" } as const;

	it("opens the manual on ? and the 図鑑 on /, returning to the run", () => {
		expect(toScreenStep(playing, "?", buildKey(), context)?.screen).toEqual({
			kind: "manual",
			page: 0,
			returnTo: "playing",
		});
		expect(toScreenStep(playing, "/", buildKey(), context)?.screen).toEqual({
			kind: "catalog-cover",
			cursor: 0,
			returnTo: "playing",
		});
	});

	it("asks before quitting on Q", () => {
		expect(toScreenStep(playing, "Q", buildKey(), context)?.screen).toEqual({
			kind: "confirming-quit",
		});
	});

	it("leaves every other key to the game", () => {
		expect(toScreenStep(playing, "h", buildKey(), context)).toBeUndefined();
		expect(toScreenStep(playing, "q", buildKey(), context)).toBeUndefined();
	});
});

describe("toScreenStep on the quit confirmation", () => {
	const confirming = { kind: "confirming-quit" } as const;

	it("quits the run on y and shows its ending", () => {
		expect(toScreenStep(confirming, "y", buildKey(), context)).toEqual({
			screen: { kind: "game-end", page: 0 },
			effect: { type: "quit-run" },
		});
	});

	it("goes back to the run on any other key", () => {
		expect(toScreenStep(confirming, "n", buildKey(), context)).toEqual({
			screen: { kind: "playing" },
		});
	});
});

describe("toScreenStep after the run ended", () => {
	it("moves on through the ending's pages to the ranking, and from there to the title", () => {
		expect(
			toScreenStep({ kind: "run-ended" }, "x", buildKey(), context),
		).toEqual({ screen: { kind: "game-end", page: 0 } });
		expect(
			toScreenStep({ kind: "game-end", page: 0 }, "x", buildKey(), context),
		).toEqual({ screen: { kind: "game-end", page: 1 } });
		expect(
			toScreenStep({ kind: "game-end", page: 1 }, "x", buildKey(), context),
		).toEqual({ screen: { kind: "ranking", afterRun: true } });
		expect(
			toScreenStep(
				{ kind: "ranking", afterRun: true },
				"x",
				buildKey(),
				context,
			),
		).toEqual({ screen: { kind: "title", cursor: 0 } });
	});
});

describe("toScreenStep on a text screen", () => {
	it("hands the key to the text screens' own steps (textPageSteps.ts)", () => {
		expect(
			toScreenStep(
				{ kind: "manual", page: 1, returnTo: "playing" },
				"",
				buildKey({ escape: true }),
				context,
			),
		).toEqual({ screen: { kind: "playing" } });
	});
});

describe("toScreenStep and the log", () => {
	const playing = { kind: "playing" } as const;
	const log = { kind: "log" } as const;

	it("opens the log on L mid-run", () => {
		expect(toScreenStep(playing, "M", buildKey(), context)).toEqual({
			screen: log,
		});
	});

	it("goes back to the run on Esc or L", () => {
		expect(toScreenStep(log, "", buildKey({ escape: true }), context)).toEqual({
			screen: playing,
		});
		expect(toScreenStep(log, "M", buildKey(), context)).toEqual({
			screen: playing,
		});
	});

	it("keeps any other key from playing a turn while the log is open", () => {
		expect(toScreenStep(log, "h", buildKey(), context)).toEqual({
			screen: log,
		});
		expect(toScreenStep(log, " ", buildKey(), context)).toEqual({
			screen: log,
		});
	});
});

describe("toScreenStep and the discoveries", () => {
	const playing = { kind: "playing" } as const;
	const discoveries = { kind: "discoveries" } as const;

	it("opens the discoveries on D mid-run, and goes back on Esc or D", () => {
		expect(toScreenStep(playing, "D", buildKey(), context)).toEqual({
			screen: discoveries,
		});
		expect(
			toScreenStep(discoveries, "", buildKey({ escape: true }), context),
		).toEqual({ screen: playing });
		expect(toScreenStep(discoveries, "D", buildKey(), context)).toEqual({
			screen: playing,
		});
	});

	it("keeps any other key from playing a turn while they are open", () => {
		expect(toScreenStep(discoveries, "h", buildKey(), context)).toEqual({
			screen: discoveries,
		});
	});
});
