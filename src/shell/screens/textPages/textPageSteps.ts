import { toDirection } from "../../../game/keymap.ts";
import {
	CATALOG_KEY,
	clampIndex,
	MANUAL_KEY,
	PLAYING_SCREEN,
	type ReturnTarget,
	type Screen,
	type ScreenContext,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "../screenTypes.ts";

// Keypresses on the text screens — the manual, the 図鑑 (its cover and its
// pages) and the license. Split out of screen.ts, which hands these screens
// here, like titleSteps.ts and gameEnd/gameEndSteps.ts.

/** The screens whose keys this file handles. */
export type TextPageScreen = Extract<
	Screen,
	{ readonly kind: "manual" | "catalog-cover" | "catalog" | "license" }
>;

/** ← / h / numpad 4 back a page, → / l / numpad 6 / space forward; 0 for any other key. */
const toPageStep = (input: string, key: ScreenKey): number => {
	const direction = toDirection(input, key);
	if (direction === "west") {
		return -1;
	}
	return direction === "east" || input === " " ? 1 : 0;
};

/** ↑ / k / numpad 8 to the previous section's first page, ↓ / j / numpad 2 to the next one's. */
const jumpCatalogSection = (
	page: number,
	input: string,
	key: ScreenKey,
	starts: readonly number[],
): number | undefined => {
	const direction = toDirection(input, key);
	if (direction === "south") {
		return starts.find((start) => start > page);
	}
	if (direction === "north") {
		const current = starts.filter((start) => start <= page).length - 1;
		return starts[Math.max(current - 1, 0)];
	}
	return undefined;
};

const toReturnStep = (returnTo: ReturnTarget): ScreenStep => ({
	screen: returnTo === "title" ? TITLE_SCREEN : PLAYING_SCREEN,
});

/** Which section `page` belongs to — where Esc puts the cover's cursor. */
const findSectionIndex = (page: number, starts: readonly number[]): number =>
	Math.max(starts.filter((start) => start <= page).length - 1, 0);

/** The cover: ↑↓ / j k / numpad 8 2 pick a section, Enter opens its first page. */
const toCatalogCoverStep = (
	cursor: number,
	returnTo: ReturnTarget,
	input: string,
	key: ScreenKey,
	starts: readonly number[],
): ScreenStep => {
	if (key.escape || input === CATALOG_KEY) {
		return toReturnStep(returnTo);
	}
	if (key.return) {
		return {
			screen: { kind: "catalog", page: starts[cursor] ?? 0, returnTo },
		};
	}
	const direction = toDirection(input, key);
	const step = direction === "north" ? -1 : 0;
	const next = clampIndex(
		cursor + (direction === "south" ? 1 : step),
		starts.length,
	);
	return { screen: { kind: "catalog-cover", cursor: next, returnTo } };
};

/** One keypress on a text screen. */
export const toTextPageStep = (
	screen: TextPageScreen,
	input: string,
	key: ScreenKey,
	context: ScreenContext,
): ScreenStep => {
	switch (screen.kind) {
		case "manual": {
			if (key.escape || input === MANUAL_KEY) {
				return toReturnStep(screen.returnTo);
			}
			const page = clampIndex(
				screen.page + toPageStep(input, key),
				context.manualPageCount,
			);
			return { screen: { ...screen, page } };
		}
		case "catalog-cover":
			return toCatalogCoverStep(
				screen.cursor,
				screen.returnTo,
				input,
				key,
				context.catalogSectionStarts,
			);
		case "catalog": {
			if (input === CATALOG_KEY) {
				return toReturnStep(screen.returnTo);
			}
			if (key.escape) {
				return {
					screen: {
						kind: "catalog-cover",
						cursor: findSectionIndex(screen.page, context.catalogSectionStarts),
						returnTo: screen.returnTo,
					},
				};
			}
			const jumped = jumpCatalogSection(
				screen.page,
				input,
				key,
				context.catalogSectionStarts,
			);
			const page = clampIndex(
				jumped ?? screen.page + toPageStep(input, key),
				context.catalogPageCount,
			);
			return { screen: { ...screen, page } };
		}
		case "license": {
			if (key.escape) {
				return { screen: TITLE_SCREEN };
			}
			const page = clampIndex(
				screen.page + toPageStep(input, key),
				context.licensePageCount,
			);
			return { screen: { kind: "license", page } };
		}
	}
};
