import type { Wording } from "../../i18n/wording.ts";
import type { Session } from "../../session.ts";
import type { Screen } from "../screenTypes.ts";
import type { GameNotice } from "./gameView.tsx";

// Which system notices show under a run's log lines (app/session concerns,
// never game events): split out of screenView.tsx, which keeps picking the
// screen to draw.

/** The notices for `screen`, top to bottom: the stairs hint, the full-width input warning, a stopped rest, the save, and the quit or run-ended prompt. */
export const collectNotices = (
	screen: Screen,
	session: Session,
	showFullWidthWarning: boolean,
	restInterrupted: boolean,
	wording: Wording,
): readonly GameNotice[] => {
	const {
		FULL_WIDTH_INPUT_WARNING,
		formatStairsHint,
		GAME_SAVED_MESSAGE,
		QUIT_CONFIRM_PROMPT,
		REST_INTERRUPTED_NOTICE,
		RUN_ENDED_PROMPT,
	} = wording.systemMessages;
	const stairsHint = formatStairsHint(session.state);
	return [
		...(stairsHint === undefined
			? []
			: [{ text: stairsHint, color: "cyan" as const }]),
		...(showFullWidthWarning
			? [{ text: FULL_WIDTH_INPUT_WARNING, color: "yellow" as const }]
			: []),
		...(restInterrupted
			? [{ text: REST_INTERRUPTED_NOTICE, color: "yellow" as const }]
			: []),
		...(session.state.status === "suspended"
			? [{ text: GAME_SAVED_MESSAGE, color: "cyan" as const }]
			: []),
		...(screen.kind === "confirming-quit"
			? [{ text: QUIT_CONFIRM_PROMPT, color: "yellow" as const }]
			: []),
		...(screen.kind === "run-ended"
			? [{ text: RUN_ENDED_PROMPT, color: "cyan" as const }]
			: []),
	];
};
