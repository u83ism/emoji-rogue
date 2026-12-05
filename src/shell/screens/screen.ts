import { toGameEndStep } from "./gameEnd/gameEndSteps.ts";
import {
	clampIndex,
	PLAYING_SCREEN,
	type ReturnTarget,
	type Screen,
	type ScreenContext,
	type ScreenKey,
	type ScreenStep,
	TITLE_SCREEN,
} from "./screenTypes.ts";
import { toSetupStep } from "./setupSteps.ts";
import { toTitleStep } from "./titleSteps.ts";

// How a keypress moves between the CLI's screens (screenTypes.ts has the
// vocabulary, titleSteps.ts the title and seed entry). Pure: main.tsx
// carries out the returned effect.

/** Original Rogue's keys: `?` help, `/` identify a symbol, `Q` quit (command.c). */
export const MANUAL_KEY = "?";
export const CATALOG_KEY = "/";
export const QUIT_KEY = "Q";

/** ← / h back a page, → / l / space forward; 0 for any other key. */
const toPageStep = (input: string, key: ScreenKey): number => {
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

const toReturnStep = (returnTo: ReturnTarget): ScreenStep => ({
	screen: returnTo === "title" ? TITLE_SCREEN : PLAYING_SCREEN,
});

/** Which section `page` belongs to — where Esc puts the cover's cursor. */
const findSectionIndex = (page: number, starts: readonly number[]): number =>
	Math.max(starts.filter((start) => start <= page).length - 1, 0);

/** The cover: ↑↓ / j k pick a section, Enter opens its first page. */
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
	const step = key.upArrow || input === "k" ? -1 : 0;
	const next = clampIndex(
		cursor + (key.downArrow || input === "j" ? 1 : step),
		starts.length,
	);
	return { screen: { kind: "catalog-cover", cursor: next, returnTo } };
};

/**
 * One keypress on `screen`. Undefined only while playing and the key isn't
 * one of the screen keys (`?`, `/`, `Q`) — the shell then hands it to the
 * game as usual.
 */
export const toScreenStep = (
	screen: Screen,
	input: string,
	key: ScreenKey,
	context: ScreenContext,
): ScreenStep | undefined => {
	switch (screen.kind) {
		case "title":
			return toTitleStep(
				screen.cursor,
				input,
				key,
				context.hasSave,
				context.hasReplay,
				context.lastPlayerName,
			);
		case "setup":
			return toSetupStep(screen, input, key);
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
		case "playing":
			if (input === MANUAL_KEY) {
				return { screen: { kind: "manual", page: 0, returnTo: "playing" } };
			}
			if (input === CATALOG_KEY) {
				return {
					screen: { kind: "catalog-cover", cursor: 0, returnTo: "playing" },
				};
			}
			return input === QUIT_KEY
				? { screen: { kind: "confirming-quit" } }
				: undefined;
		case "confirming-quit":
			return input === "y" || input === "Y"
				? {
						screen: { kind: "game-end", page: 0 },
						effect: { type: "quit-run" },
					}
				: { screen: PLAYING_SCREEN };
		case "run-ended":
			return { screen: { kind: "game-end", page: 0 } };
		case "game-end":
			return toGameEndStep(screen.page, context.gameEndPageCount);
		case "ranking":
			return { screen: TITLE_SCREEN };
		case "replay":
			/* any other key is the playback's (useReplayPlayback.ts), never the game's */
			return key.escape || input === "q"
				? { screen: TITLE_SCREEN }
				: { screen };
	}
};
