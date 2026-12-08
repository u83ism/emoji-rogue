import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../i18n/wording.ts";
import { RankingScreen } from "./rankingScreen.tsx";

describe("RankingScreen", () => {
	it("says there is no record yet when the ranking is empty", () => {
		const frame =
			render(
				<RankingScreen
					wording={JA_WORDING}
					ranking={[]}
					highlightedRank={undefined}
					width={100}
					height={10}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(frame).toContain("まだ記録がありません");
		expect(frame).toContain("タイトルに戻ります");
	});

	it("lists the runs, best first", () => {
		const frame =
			render(
				<RankingScreen
					wording={JA_WORDING}
					ranking={[
						{
							score: 500,
							playerName: "ゆうやみ",
							outcome: "won",
							floor: 26,
							deathCause: undefined,
							endedAt: 2,
						},
						{
							score: 90,
							playerName: "名無し",
							outcome: "quit",
							floor: 2,
							deathCause: undefined,
							endedAt: 1,
						},
					]}
					highlightedRank={1}
					width={100}
					height={10}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(frame.indexOf("ゆうやみ")).toBeLessThan(frame.indexOf("名無し"));
		expect(frame).toContain("魔除けを手に生還した(最深B26F)");
		expect(frame).toContain("🏆 ランキング");
		expect(frame).toContain("🥇");
		expect(frame).toContain("🏆 魔除けを手に生還した(最深B26F)");
		expect(frame).toContain("🏃 B2Fでやめた");
	});
});
