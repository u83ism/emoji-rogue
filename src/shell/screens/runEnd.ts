import type { Replay } from "../../game/format/replay.ts";
import type { GameState } from "../../game/state.ts";
import type { Session } from "../session.ts";

// What the app does once the run on screen stops: a suspended run is saved
// to resume, a finished one goes on the ranking and its replay is kept.
// Called by the key that stopped the run (useGameSession.ts's onRunEnd),
// not by an effect watching the status — React's "You Might Not Need an
// Effect" puts what an action causes in the handler of that action
// (2026-12-12; it was a useEffect split out of app.tsx on 2026-12-07).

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

/** Carries out `effects` for `run`, which has just stopped playing. */
export const performRunEnd = (run: Session, effects: RunEndEffects): void => {
	const { status } = run.state;
	if (status === "playing") {
		return;
	}
	if (status === "suspended") {
		/* the save must record an in-progress run, ready to resume */
		effects.saveGame({ ...run, state: { ...run.state, status: "playing" } });
		effects.leave();
		return;
	}
	if (run.replay !== undefined) {
		effects.saveReplay(run.replay);
	}
	effects.saveRunToRanking(run.state);
	/* a quit has already moved on to the ranking (screen.ts) */
	if (status !== "exited") {
		effects.showRunEnded();
	}
};
