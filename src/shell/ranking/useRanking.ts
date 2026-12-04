import { useState } from "react";
import type { GameState } from "../../game/state.ts";
import {
	buildRankingEntry,
	insertRankingEntry,
	type RankingEntry,
} from "./ranking.ts";

// The app's hold on the ranking: the list as last read or written, and
// where the run that just ended placed. Reading and writing go through the
// platform (a file in the CLI, localStorage in the browser).

export interface RankingStore {
	readonly loadRanking: () => readonly RankingEntry[];
	readonly saveRanking: (ranking: readonly RankingEntry[]) => void;
}

export interface RankingHold {
	readonly ranking: readonly RankingEntry[];
	/** The last finished run's entry, ranked or not — undefined before one. */
	readonly lastEntry: RankingEntry | undefined;
	/** The last recorded run's place — undefined before one, or when it did not rank. */
	readonly lastRank: number | undefined;
	/** Puts a finished run on the ranking and saves it (a run still going is ignored). */
	readonly saveRunToRanking: (state: GameState) => void;
}

export const useRanking = (store: RankingStore): RankingHold => {
	const [ranking, setRanking] = useState(store.loadRanking);
	const [lastEntry, setLastEntry] = useState<RankingEntry | undefined>(
		undefined,
	);
	const [lastRank, setLastRank] = useState<number | undefined>(undefined);
	const saveRunToRanking = (state: GameState): void => {
		const entry = buildRankingEntry(state, Date.now());
		if (entry === undefined) {
			return;
		}
		/* read again: another window may have finished a run since */
		const insertion = insertRankingEntry(store.loadRanking(), entry);
		store.saveRanking(insertion.ranking);
		setRanking(insertion.ranking);
		setLastEntry(entry);
		setLastRank(insertion.rank);
	};
	return { ranking, lastEntry, lastRank, saveRunToRanking };
};
