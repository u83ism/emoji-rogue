import { describe, expect, it } from "vitest";
import { advanceScreen } from "./screen.js";
import type { ScreenContext, ScreenKey } from "./screenTypes.js";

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
	lastPlayerName: undefined,
	manualPageCount: 2,
	catalogPageCount: 6,
	licensePageCount: 3,
	gameEndPageCount: 2,
	catalogSectionStarts: [0, 2, 5],
};

describe("advanceScreen while playing", () => {
	const playing = { kind: "playing" } as const;

	it("opens the manual on ? and the 図鑑 on /, returning to the run", () => {
		expect(advanceScreen(playing, "?", buildKey(), context)?.screen).toEqual({
			kind: "manual",
			page: 0,
			returnTo: "playing",
		});
		expect(advanceScreen(playing, "/", buildKey(), context)?.screen).toEqual({
			kind: "catalog-cover",
			cursor: 0,
			returnTo: "playing",
		});
	});

	it("asks before quitting on Q", () => {
		expect(advanceScreen(playing, "Q", buildKey(), context)?.screen).toEqual({
			kind: "confirming-quit",
		});
	});

	it("leaves every other key to the game", () => {
		expect(advanceScreen(playing, "h", buildKey(), context)).toBeUndefined();
		expect(advanceScreen(playing, "q", buildKey(), context)).toBeUndefined();
	});
});

describe("advanceScreen on the quit confirmation", () => {
	const confirming = { kind: "confirming-quit" } as const;

	it("quits the run on y and shows its ending", () => {
		expect(advanceScreen(confirming, "y", buildKey(), context)).toEqual({
			screen: { kind: "game-end", page: 0 },
			effect: { type: "quit-run" },
		});
	});

	it("goes back to the run on any other key", () => {
		expect(advanceScreen(confirming, "n", buildKey(), context)).toEqual({
			screen: { kind: "playing" },
		});
	});
});

describe("advanceScreen on the text pages", () => {
	it("pages with ←→ and h/l, stopping at the ends", () => {
		const manual = { kind: "manual", page: 0, returnTo: "title" } as const;
		expect(
			advanceScreen(manual, "", buildKey({ rightArrow: true }), context)
				?.screen,
		).toMatchObject({ page: 1 });
		expect(
			advanceScreen({ ...manual, page: 1 }, "l", buildKey(), context)?.screen,
		).toMatchObject({ page: 1 });
		expect(
			advanceScreen(manual, "h", buildKey(), context)?.screen,
		).toMatchObject({ page: 0 });
	});

	it("jumps between catalog sections with ↑↓ and j/k", () => {
		const catalog = { kind: "catalog", page: 3, returnTo: "playing" } as const;
		expect(
			advanceScreen(catalog, "j", buildKey(), context)?.screen,
		).toMatchObject({ page: 5 });
		expect(
			advanceScreen(catalog, "", buildKey({ upArrow: true }), context)?.screen,
		).toMatchObject({ page: 0 });
		expect(
			advanceScreen({ ...catalog, page: 5 }, "j", buildKey(), context)?.screen,
		).toMatchObject({ page: 5 });
	});

	it("picks a section on the 図鑑's cover and opens its first page", () => {
		const cover = {
			kind: "catalog-cover",
			cursor: 1,
			returnTo: "title",
		} as const;
		expect(
			advanceScreen(cover, "", buildKey({ downArrow: true }), context)?.screen,
		).toEqual({ ...cover, cursor: 2 });
		expect(
			advanceScreen({ ...cover, cursor: 2 }, "j", buildKey(), context)?.screen,
		).toEqual({ ...cover, cursor: 2 });
		expect(advanceScreen(cover, "k", buildKey(), context)?.screen).toEqual({
			...cover,
			cursor: 0,
		});
		expect(
			advanceScreen(cover, "", buildKey({ return: true }), context)?.screen,
		).toEqual({ kind: "catalog", page: 2, returnTo: "title" });
	});

	it("goes back from a 図鑑 page to the cover on Esc, at that page's section", () => {
		expect(
			advanceScreen(
				{ kind: "catalog", page: 4, returnTo: "playing" },
				"",
				buildKey({ escape: true }),
				context,
			)?.screen,
		).toEqual({ kind: "catalog-cover", cursor: 1, returnTo: "playing" });
		expect(
			advanceScreen(
				{ kind: "catalog-cover", cursor: 1, returnTo: "playing" },
				"",
				buildKey({ escape: true }),
				context,
			)?.screen,
		).toEqual({ kind: "playing" });
	});

	it("closes on Esc or its own key, back to where it was opened", () => {
		expect(
			advanceScreen(
				{ kind: "catalog", page: 3, returnTo: "playing" },
				"/",
				buildKey(),
				context,
			)?.screen,
		).toEqual({ kind: "playing" });
		expect(
			advanceScreen(
				{ kind: "manual", page: 1, returnTo: "title" },
				"",
				buildKey({ escape: true }),
				context,
			)?.screen,
		).toEqual({ kind: "title", cursor: 0 });
	});
});

describe("advanceScreen after the run ended", () => {
	it("moves on through the ending's pages to the ranking, and from there to the title", () => {
		expect(
			advanceScreen({ kind: "run-ended" }, "x", buildKey(), context),
		).toEqual({ screen: { kind: "game-end", page: 0 } });
		expect(
			advanceScreen({ kind: "game-end", page: 0 }, "x", buildKey(), context),
		).toEqual({ screen: { kind: "game-end", page: 1 } });
		expect(
			advanceScreen({ kind: "game-end", page: 1 }, "x", buildKey(), context),
		).toEqual({ screen: { kind: "ranking", afterRun: true } });
		expect(
			advanceScreen(
				{ kind: "ranking", afterRun: true },
				"x",
				buildKey(),
				context,
			),
		).toEqual({ screen: { kind: "title", cursor: 0 } });
	});
});

describe("advanceScreen on the license", () => {
	const license = { kind: "license", page: 1 } as const;

	it("pages with ←→ inside the page count and goes back to the title on Esc", () => {
		expect(
			advanceScreen(license, "", buildKey({ rightArrow: true }), context)
				?.screen,
		).toEqual({ kind: "license", page: 2 });
		expect(
			advanceScreen({ kind: "license", page: 2 }, "l", buildKey(), context)
				?.screen,
		).toEqual({ kind: "license", page: 2 });
		expect(
			advanceScreen(license, "", buildKey({ escape: true }), context)?.screen,
		).toEqual({ kind: "title", cursor: 0 });
	});
});
