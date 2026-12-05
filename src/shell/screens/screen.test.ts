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

describe("toScreenStep on the text pages", () => {
	it("pages with ←→ and h/l, stopping at the ends", () => {
		const manual = { kind: "manual", page: 0, returnTo: "title" } as const;
		expect(
			toScreenStep(manual, "", buildKey({ rightArrow: true }), context)?.screen,
		).toMatchObject({ page: 1 });
		expect(
			toScreenStep({ ...manual, page: 1 }, "l", buildKey(), context)?.screen,
		).toMatchObject({ page: 1 });
		expect(
			toScreenStep(manual, "h", buildKey(), context)?.screen,
		).toMatchObject({ page: 0 });
	});

	it("jumps between catalog sections with ↑↓ and j/k", () => {
		const catalog = { kind: "catalog", page: 3, returnTo: "playing" } as const;
		expect(
			toScreenStep(catalog, "j", buildKey(), context)?.screen,
		).toMatchObject({ page: 5 });
		expect(
			toScreenStep(catalog, "", buildKey({ upArrow: true }), context)?.screen,
		).toMatchObject({ page: 0 });
		expect(
			toScreenStep({ ...catalog, page: 5 }, "j", buildKey(), context)?.screen,
		).toMatchObject({ page: 5 });
	});

	it("picks a section on the 図鑑's cover and opens its first page", () => {
		const cover = {
			kind: "catalog-cover",
			cursor: 1,
			returnTo: "title",
		} as const;
		expect(
			toScreenStep(cover, "", buildKey({ downArrow: true }), context)?.screen,
		).toEqual({ ...cover, cursor: 2 });
		expect(
			toScreenStep({ ...cover, cursor: 2 }, "j", buildKey(), context)?.screen,
		).toEqual({ ...cover, cursor: 2 });
		expect(toScreenStep(cover, "k", buildKey(), context)?.screen).toEqual({
			...cover,
			cursor: 0,
		});
		expect(
			toScreenStep(cover, "", buildKey({ return: true }), context)?.screen,
		).toEqual({ kind: "catalog", page: 2, returnTo: "title" });
	});

	it("goes back from a 図鑑 page to the cover on Esc, at that page's section", () => {
		expect(
			toScreenStep(
				{ kind: "catalog", page: 4, returnTo: "playing" },
				"",
				buildKey({ escape: true }),
				context,
			)?.screen,
		).toEqual({ kind: "catalog-cover", cursor: 1, returnTo: "playing" });
		expect(
			toScreenStep(
				{ kind: "catalog-cover", cursor: 1, returnTo: "playing" },
				"",
				buildKey({ escape: true }),
				context,
			)?.screen,
		).toEqual({ kind: "playing" });
	});

	it("closes on Esc or its own key, back to where it was opened", () => {
		expect(
			toScreenStep(
				{ kind: "catalog", page: 3, returnTo: "playing" },
				"/",
				buildKey(),
				context,
			)?.screen,
		).toEqual({ kind: "playing" });
		expect(
			toScreenStep(
				{ kind: "manual", page: 1, returnTo: "title" },
				"",
				buildKey({ escape: true }),
				context,
			)?.screen,
		).toEqual({ kind: "title", cursor: 0 });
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

describe("toScreenStep on the license", () => {
	const license = { kind: "license", page: 1 } as const;

	it("pages with ←→ inside the page count and goes back to the title on Esc", () => {
		expect(
			toScreenStep(license, "", buildKey({ rightArrow: true }), context)
				?.screen,
		).toEqual({ kind: "license", page: 2 });
		expect(
			toScreenStep({ kind: "license", page: 2 }, "l", buildKey(), context)
				?.screen,
		).toEqual({ kind: "license", page: 2 });
		expect(
			toScreenStep(license, "", buildKey({ escape: true }), context)?.screen,
		).toEqual({ kind: "title", cursor: 0 });
	});
});
