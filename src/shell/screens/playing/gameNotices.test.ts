import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import {
	GAME_SAVED_MESSAGE,
	QUIT_CONFIRM_PROMPT,
	REST_INTERRUPTED_NOTICE,
	RUN_ENDED_PROMPT,
} from "../../i18n/ja/systemMessages.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { collectNotices } from "./gameNotices.ts";

const session = { state: buildArenaGameState(9, 3, 1), replay: undefined };
const playing = { kind: "playing" } as const;

describe("collectNotices", () => {
	it("shows nothing on a quiet turn away from the stairs", () => {
		expect(collectNotices(playing, session, false, false, JA_WORDING)).toEqual(
			[],
		);
	});

	it("warns of a stopped rest, and asks before quitting", () => {
		expect(
			collectNotices(
				{ kind: "confirming-quit" },
				session,
				false,
				true,
				JA_WORDING,
			),
		).toEqual([
			{ text: REST_INTERRUPTED_NOTICE, color: "yellow" },
			{ text: QUIT_CONFIRM_PROMPT, color: "yellow" },
		]);
	});

	it("says the run was saved, and that it ended", () => {
		const suspended = {
			...session,
			state: { ...session.state, status: "suspended" as const },
		};
		expect(
			collectNotices(playing, suspended, false, false, JA_WORDING),
		).toEqual([{ text: GAME_SAVED_MESSAGE, color: "cyan" }]);
		expect(
			collectNotices({ kind: "run-ended" }, session, false, false, JA_WORDING),
		).toEqual([{ text: RUN_ENDED_PROMPT, color: "cyan" }]);
	});
});
