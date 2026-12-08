import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../../i18n/wording.ts";
import { buildReplayPlayback } from "./replayPlayback.ts";
import { ReplayView } from "./replayView.tsx";

const replay = {
	width: 80,
	height: 24,
	seed: 42,
	actions: [{ type: "wait" }, { type: "search" }] as const,
};

const renderReplay = (
	playback: ReturnType<typeof buildReplayPlayback> | undefined,
): string =>
	render(
		<ReplayView
			wording={JA_WORDING}
			playback={playback}
			mapWidth={80}
			mapHeight={24}
			terminalProfile="standard"
		/>,
	).lastFrame() ?? "";

describe("ReplayView", () => {
	it("says where the replay is and which keys work", () => {
		const frame = renderReplay(buildReplayPlayback(replay));
		expect(frame).toContain("リプレイ 0/2手 毎秒10手");
		expect(frame).toContain("Escでやめる");
	});

	it("says when the replay is paused, and when it is over", () => {
		const playback = buildReplayPlayback(replay);
		expect(renderReplay({ ...playback, paused: true })).toContain("一時停止中");
		expect(renderReplay({ ...playback, step: 2 })).toContain(
			"リプレイの終わりです(2手)",
		);
	});

	it("draws nothing before the replay starts", () => {
		expect(renderReplay(undefined).trim()).toBe("");
	});
});
