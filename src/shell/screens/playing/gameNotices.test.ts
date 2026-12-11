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
		expect(
			collectNotices(playing, session, false, false, undefined, JA_WORDING),
		).toEqual([]);
	});

	it("warns of a stopped rest, and asks before quitting", () => {
		expect(
			collectNotices(
				{ kind: "confirming-quit" },
				session,
				false,
				true,
				undefined,
				JA_WORDING,
			),
		).toEqual([
			{ text: REST_INTERRUPTED_NOTICE, color: "yellow" },
			{ text: QUIT_CONFIRM_PROMPT, color: "yellow" },
		]);
	});

	it("shows the staircase prompt in the stairs hint's place", () => {
		const onStairs = {
			...session,
			state: { ...session.state, stairs: session.state.player },
		};
		expect(
			collectNotices(
				playing,
				onStairs,
				false,
				false,
				{ options: ["descend", "stay"], cursor: 1 },
				JA_WORDING,
			),
		).toEqual([
			{
				text: "階段です。",
				color: "cyan",
				choices: {
					labels: ["下りる", "下りない"],
					cursor: 1,
					hint: "←→:選ぶ  Enter:決める  Esc:やめる",
				},
			},
		]);
		expect(
			collectNotices(playing, onStairs, false, false, undefined, JA_WORDING),
		).toEqual([{ text: "階段です。Shift+.(>)で下ります", color: "cyan" }]);
	});

	it("says the run was saved, and that it ended", () => {
		const suspended = {
			...session,
			state: { ...session.state, status: "suspended" as const },
		};
		expect(
			collectNotices(playing, suspended, false, false, undefined, JA_WORDING),
		).toEqual([{ text: GAME_SAVED_MESSAGE, color: "cyan" }]);
		expect(
			collectNotices(
				{ kind: "run-ended" },
				session,
				false,
				false,
				undefined,
				JA_WORDING,
			),
		).toEqual([{ text: RUN_ENDED_PROMPT, color: "cyan" }]);
	});
});
