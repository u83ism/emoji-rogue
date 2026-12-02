import {
	clampIndex,
	PLAYING_SCREEN,
	type ReturnTarget,
	type Screen,
	type ScreenContext,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "./screenTypes.js";
import { advanceSetup, advanceTitle } from "./titleSteps.js";

// How a keypress moves between the CLI's screens (screenTypes.ts has the
// vocabulary, titleSteps.ts the title and seed entry). Pure: main.tsx
// carries out the returned effect.

/** Original Rogue's keys: `?` help, `/` identify a symbol, `Q` quit (command.c). */
export const MANUAL_KEY = "?";
export const CATALOG_KEY = "/";
export const QUIT_KEY = "Q";

/** ← / h back a page, → / l / space forward; 0 for any other key. */
const resolvePageStep = (input: string, key: ScreenKey): number => {
	if (key.leftArrow || input === "h") {
		return -1;
	}
	return key.rightArrow || input === "l" || input === " " ? 1 : 0;
};

/** ↑ / k to the previous section's first page, ↓ / j to the next one's. */
const jumpCatalogSection = (
	page: number,
	input: string,
	key: ScreenKey,
	starts: readonly number[],
): number | undefined => {
	if (key.downArrow || input === "j") {
		return starts.find((start) => start > page);
	}
	if (key.upArrow || input === "k") {
		const current = starts.filter((start) => start <= page).length - 1;
		return starts[Math.max(current - 1, 0)];
	}
	return undefined;
};

const leavePage = (returnTo: ReturnTarget): ScreenStep => ({
	screen: returnTo === "title" ? TITLE_SCREEN : PLAYING_SCREEN,
});

/**
 * One keypress on `screen`. Undefined only while playing and the key isn't
 * one of the screen keys (`?`, `/`, `Q`) — the shell then hands it to the
 * game as usual.
 */
export const advanceScreen = (
	screen: Screen,
	input: string,
	key: ScreenKey,
	context: ScreenContext,
): ScreenStep | undefined => {
	switch (screen.kind) {
		case "title":
			return advanceTitle(screen.cursor, input, key, context.hasSave);
		case "setup":
			return advanceSetup(screen.seedText, input, key);
		case "manual": {
			if (key.escape || input === MANUAL_KEY) {
				return leavePage(screen.returnTo);
			}
			const page = clampIndex(
				screen.page + resolvePageStep(input, key),
				context.manualPageCount,
			);
			return { screen: { ...screen, page } };
		}
		case "catalog": {
			if (key.escape || input === CATALOG_KEY) {
				return leavePage(screen.returnTo);
			}
			const jumped = jumpCatalogSection(
				screen.page,
				input,
				key,
				context.catalogSectionStarts,
			);
			const page = clampIndex(
				jumped ?? screen.page + resolvePageStep(input, key),
				context.catalogPageCount,
			);
			return { screen: { ...screen, page } };
		}
		case "license": {
			if (key.escape) {
				return { screen: TITLE_SCREEN };
			}
			const page = clampIndex(
				screen.page + resolvePageStep(input, key),
				context.licensePageCount,
			);
			return { screen: { kind: "license", page } };
		}
		case "playing":
			if (input === MANUAL_KEY) {
				return { screen: { kind: "manual", page: 0, returnTo: "playing" } };
			}
			if (input === CATALOG_KEY) {
				return { screen: { kind: "catalog", page: 0, returnTo: "playing" } };
			}
			return input === QUIT_KEY
				? { screen: { kind: "confirming-quit" } }
				: undefined;
		case "confirming-quit":
			return input === "y" || input === "Y"
				? { screen: TITLE_SCREEN, effect: { type: "quit-run" } }
				: { screen: PLAYING_SCREEN };
		case "run-ended":
			return { screen: TITLE_SCREEN };
	}
};
