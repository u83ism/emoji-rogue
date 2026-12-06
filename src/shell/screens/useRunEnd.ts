import { useEffect } from "react";
import type { Replay } from "../../game/format/replay.ts";
import type { GameState } from "../../game/state.ts";
import type { Session } from "../session.ts";

// What the app does once the run on screen stops: a suspended run is saved
// to resume, a finished one goes on the ranking and its replay is kept.
// Split out of app.tsx (2026-12-07, the human's choice) when the arrival on
// a floor took it past the file-size limit.

export interface RunEndEffects {
	/** Keeps a suspended run, ready for つづきから. */
	readonly saveGame: (run: Session) => void;
	/** Leaves the app, or goes back to the title (Platform's leaveTo). */
	readonly leave: () => void;
	readonly saveReplay: (replay: Replay) => void;
	readonly saveRunToRanking: (state: GameState) => void;
	/** Moves to the run-ended screen. */
	readonly showRunEnded: () => void;
}

/** Carries out `effects` once, whenever the run's status changes from playing. */
export const useRunEnd = (
	session: Session | undefined,
	effects: RunEndEffects,
): void => {
	const status = session?.state.status;
	// biome-ignore lint/correctness/useExhaustiveDependencies: the effects are fixed for the app's lifetime; this runs on run-status changes only
	useEffect(() => {
		if (session === undefined || status === "playing") {
			return;
		}
		if (status === "suspended") {
			/* the save must record an in-progress run, ready to resume */
			effects.saveGame({
				...session,
				state: { ...session.state, status: "playing" },
			});
			effects.leave();
			return;
		}
		if (session.replay !== undefined) {
			effects.saveReplay(session.replay);
		}
		effects.saveRunToRanking(session.state);
		/* a quit has already moved on to the ranking (screen.ts) */
		if (status !== "exited") {
			effects.showRunEnded();
		}
	}, [session, status]);
};
