import { describe, expect, it } from "vitest";
import type { ScreenContext, ScreenKey } from "../screenTypes.ts";
import { toTextPageStep } from "./textPageSteps.ts";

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

describe("toTextPageStep on the text pages", () => {
	it("pages with ←→ and h/l, stopping at the ends", () => {
		const manual = { kind: "manual", page: 0, returnTo: "title" } as const;
		expect(
			toTextPageStep(manual, "", buildKey({ rightArrow: true }), context)
				.screen,
		).toMatchObject({ page: 1 });
		expect(
			toTextPageStep({ ...manual, page: 1 }, "l", buildKey(), context).screen,
		).toMatchObject({ page: 1 });
		expect(
			toTextPageStep(manual, "h", buildKey(), context).screen,
		).toMatchObject({ page: 0 });
	});

	it("pages with the number pad's 4 and 6, and jumps sections with 8 and 2", () => {
		const manual = { kind: "manual", page: 0, returnTo: "title" } as const;
		expect(
			toTextPageStep(manual, "6", buildKey(), context).screen,
		).toMatchObject({ page: 1 });
		expect(
			toTextPageStep({ ...manual, page: 1 }, "4", buildKey(), context).screen,
		).toMatchObject({ page: 0 });
		const catalog = { kind: "catalog", page: 3, returnTo: "playing" } as const;
		expect(
			toTextPageStep(catalog, "2", buildKey(), context).screen,
		).toMatchObject({ page: 5 });
		expect(
			toTextPageStep(catalog, "8", buildKey(), context).screen,
		).toMatchObject({ page: 0 });
		const cover = {
			kind: "catalog-cover",
			cursor: 1,
			returnTo: "title",
		} as const;
		expect(toTextPageStep(cover, "2", buildKey(), context).screen).toEqual({
			...cover,
			cursor: 2,
		});
		expect(toTextPageStep(cover, "8", buildKey(), context).screen).toEqual({
			...cover,
			cursor: 0,
		});
	});

	it("jumps between catalog sections with ↑↓ and j/k", () => {
		const catalog = { kind: "catalog", page: 3, returnTo: "playing" } as const;
		expect(
			toTextPageStep(catalog, "j", buildKey(), context).screen,
		).toMatchObject({ page: 5 });
		expect(
			toTextPageStep(catalog, "", buildKey({ upArrow: true }), context).screen,
		).toMatchObject({ page: 0 });
		expect(
			toTextPageStep({ ...catalog, page: 5 }, "j", buildKey(), context).screen,
		).toMatchObject({ page: 5 });
	});

	it("picks a section on the 図鑑's cover and opens its first page", () => {
		const cover = {
			kind: "catalog-cover",
			cursor: 1,
			returnTo: "title",
		} as const;
		expect(
			toTextPageStep(cover, "", buildKey({ downArrow: true }), context).screen,
		).toEqual({ ...cover, cursor: 2 });
		expect(
			toTextPageStep({ ...cover, cursor: 2 }, "j", buildKey(), context).screen,
		).toEqual({ ...cover, cursor: 2 });
		expect(toTextPageStep(cover, "k", buildKey(), context).screen).toEqual({
			...cover,
			cursor: 0,
		});
		expect(
			toTextPageStep(cover, "", buildKey({ return: true }), context).screen,
		).toEqual({ kind: "catalog", page: 2, returnTo: "title" });
	});

	it("goes back from a 図鑑 page to the cover on Esc, at that page's section", () => {
		expect(
			toTextPageStep(
				{ kind: "catalog", page: 4, returnTo: "playing" },
				"",
				buildKey({ escape: true }),
				context,
			).screen,
		).toEqual({ kind: "catalog-cover", cursor: 1, returnTo: "playing" });
		expect(
			toTextPageStep(
				{ kind: "catalog-cover", cursor: 1, returnTo: "playing" },
				"",
				buildKey({ escape: true }),
				context,
			).screen,
		).toEqual({ kind: "playing" });
	});

	it("closes on Esc or its own key, back to where it was opened", () => {
		expect(
			toTextPageStep(
				{ kind: "catalog", page: 3, returnTo: "playing" },
				"/",
				buildKey(),
				context,
			).screen,
		).toEqual({ kind: "playing" });
		expect(
			toTextPageStep(
				{ kind: "manual", page: 1, returnTo: "title" },
				"",
				buildKey({ escape: true }),
				context,
			).screen,
		).toEqual({ kind: "title", cursor: 0 });
	});
});

describe("toTextPageStep on the license", () => {
	const license = { kind: "license", page: 1 } as const;

	it("pages with ←→ inside the page count and goes back to the title on Esc", () => {
		expect(
			toTextPageStep(license, "", buildKey({ rightArrow: true }), context)
				?.screen,
		).toEqual({ kind: "license", page: 2 });
		expect(
			toTextPageStep({ kind: "license", page: 2 }, "l", buildKey(), context)
				?.screen,
		).toEqual({ kind: "license", page: 2 });
		expect(
			toTextPageStep(license, "", buildKey({ escape: true }), context).screen,
		).toEqual({ kind: "title", cursor: 0 });
	});
});
