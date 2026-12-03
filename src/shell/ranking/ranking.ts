import type { DeathCause, GameEvent } from "../../game/events.ts";
import { calculateScore } from "../../game/score.ts";
import type { GameState } from "../../game/state.ts";

// The ranking: original Rogue's top-ten score list (rip.c's score()). One
// entry per finished run — killed, quit or won — kept by score, highest
// first. Every run counts, the same player's too (lcn2's ALLSCORES
// default). See docs/rogue-5.4-spec.md's 「ゲームの終わり」.

/** score.h's sc_flags: how the run ended. */
export type RunOutcome = "killed" | "killed-with-amulet" | "quit" | "won";

export interface RankingEntry {
	readonly score: number;
	readonly playerName: string;
	readonly outcome: RunOutcome;
	/** Where it ended; for a win, the deepest floor reached (max_level). */
	readonly floor: number;
	/** What killed the player — undefined unless the outcome is a death. */
	readonly deathCause: DeathCause | undefined;
	/** When the run ended, in milliseconds since the epoch (sc_time). */
	readonly endedAt: number;
}

/** NUMSCORES. */
export const RANKING_SIZE = 10;

/** The cause of the run's death: the last player-died event's. */
const findDeathCause = (state: GameState): DeathCause | undefined =>
	[...state.events]
		.reverse()
		.find(
			(event): event is Extract<GameEvent, { readonly type: "player-died" }> =>
				event.type === "player-died",
		)?.payload.by;

const toOutcome = (state: GameState): RunOutcome | undefined => {
	switch (state.status) {
		case "dead":
			return state.hasAmulet ? "killed-with-amulet" : "killed";
		case "exited":
			return "quit";
		case "won":
			return "won";
		case "playing":
		case "suspended":
			return undefined;
	}
};

/** The finished run's entry — undefined while it is still going or only suspended. */
export const buildRankingEntry = (
	state: GameState,
	endedAt: number,
): RankingEntry | undefined => {
	const outcome = toOutcome(state);
	if (outcome === undefined) {
		return undefined;
	}
	const dies = outcome === "killed" || outcome === "killed-with-amulet";
	return {
		score: calculateScore(state),
		playerName: state.playerName,
		outcome,
		floor: outcome === "won" ? state.deepestFloor : state.floor,
		deathCause: dies ? findDeathCause(state) : undefined,
		endedAt,
	};
};

export interface RankingInsertion {
	readonly ranking: readonly RankingEntry[];
	/** The new entry's place, 0-based — undefined when it did not make the list. */
	readonly rank: number | undefined;
}

/**
 * `entry` put in its place: below every entry scoring the same or more (a
 * tie keeps the older one higher), the list cut to RANKING_SIZE. A score of
 * 0 never ranks — original Rogue's empty slots hold 0 and it only takes a
 * slot with a higher score.
 */
export const insertRankingEntry = (
	ranking: readonly RankingEntry[],
	entry: RankingEntry,
): RankingInsertion => {
	const place = ranking.findIndex((ranked) => entry.score > ranked.score);
	const index = place === -1 ? ranking.length : place;
	if (entry.score <= 0 || index >= RANKING_SIZE) {
		return { ranking, rank: undefined };
	}
	return {
		ranking: [...ranking.slice(0, index), entry, ...ranking.slice(index)].slice(
			0,
			RANKING_SIZE,
		),
		rank: index,
	};
};
