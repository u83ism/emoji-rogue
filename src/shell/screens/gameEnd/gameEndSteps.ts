import type { RunOutcome } from "../../ranking/ranking.ts";
import type { Screen, ScreenStep } from "../screenTypes.ts";

// The pages a finished run shows before the ranking (original Rogue's
// death(), quit() and total_winner()): a death its tombstone, a quit one
// line of what was carried out, a win the congratulations and then what
// the pack sold for. Any key turns the page; past the last, the ranking.

export type GameEndPage = "tombstone" | "quit" | "victory" | "sales";

const GAME_END_PAGES: Readonly<Record<RunOutcome, readonly GameEndPage[]>> = {
	killed: ["tombstone"],
	"killed-with-amulet": ["tombstone"],
	quit: ["quit"],
	won: ["victory", "sales"],
};

export const listGameEndPages = (
	outcome: RunOutcome | undefined,
): readonly GameEndPage[] =>
	outcome === undefined ? [] : GAME_END_PAGES[outcome];

export const toGameEndStep = (page: number, pageCount: number): ScreenStep =>
	page + 1 < pageCount
		? { screen: { kind: "game-end", page: page + 1 } }
		: { screen: { kind: "ranking", afterRun: true } };

/** A page's words coming in (reveal.ts): which page, so another starts it over, and for how long. */
export interface RevealPlay {
	readonly key: string;
	readonly durationMs: number;
}

/** How long each page's words take to come in — the mock-ups' times, 2026-12-11. */
const GAME_END_REVEAL_MS: Readonly<Record<GameEndPage, number>> = {
	tombstone: 1500,
	quit: 1500,
	victory: 1500,
	sales: 1300,
};
const RANKING_REVEAL_MS = 1300;

/**
 * The reveal the screen plays: each page of a finished run's ending, and the
 * ranking right after it. Opened from the title, the ranking just shows.
 */
export const toRevealPlay = (
	screen: Screen,
	pages: readonly GameEndPage[],
): RevealPlay | undefined => {
	if (screen.kind === "game-end") {
		const page = pages[screen.page];
		return page === undefined
			? undefined
			: {
					key: `game-end:${screen.page}`,
					durationMs: GAME_END_REVEAL_MS[page],
				};
	}
	if (screen.kind === "ranking" && screen.afterRun) {
		return { key: "ranking", durationMs: RANKING_REVEAL_MS };
	}
	return undefined;
};
