import type { RunOutcome } from "../../ranking/ranking.js";
import type { ScreenStep } from "../screenTypes.js";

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

export const advanceGameEnd = (page: number, pageCount: number): ScreenStep =>
	page + 1 < pageCount
		? { screen: { kind: "game-end", page: page + 1 } }
		: { screen: { kind: "ranking", afterRun: true } };
