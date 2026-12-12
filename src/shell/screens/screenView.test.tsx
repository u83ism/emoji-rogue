import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import { JA_WORDING } from "../i18n/wording.ts";
import type { Screen } from "./screenTypes.ts";
import { ScreenView } from "./screenView.tsx";

const session = { state: buildArenaGameState(9, 3, 1), replay: undefined };
const closedInventory = { phase: { kind: "closed" } } as const;

const renderScreen = (screen: Screen, restInterrupted = false): string =>
	render(
		<ScreenView
			wording={JA_WORDING}
			screen={screen}
			session={session}
			inventory={closedInventory}
			hasSave={false}
			replay={{
				hasReplay: false,
				playback: undefined,
				saveReplay: () => {},
			}}
			saveDiscarded={false}
			showFullWidthWarning={false}
			restInterrupted={restInterrupted}
			stairsChoice={undefined}
			arrivalFrame={undefined}
			revealProgress={1}
			ranking={{
				ranking: [
					{
						score: 1234,
						playerName: "ゆうやみ",
						outcome: "killed",
						floor: 12,
						deathCause: "troll",
						endedAt: 1,
					},
				],
				lastEntry: {
					score: 1234,
					playerName: "ゆうやみ",
					outcome: "killed",
					floor: 12,
					deathCause: "troll",
					endedAt: 1,
				},
				lastRank: 0,
			}}
			pages={{
				manual: [[{ text: "マップ", tone: "heading" }]],
				catalog: [
					{
						sectionTitle: "敵",
						sectionPage: 0,
						sectionPageCount: 2,
						lines: [{ glyph: "🧟", text: "ゾンビ", tone: "heading" }],
					},
				],
				catalogSections: [
					{ title: "敵", entryCount: 26 },
					{ title: "アイテム", entryCount: 64 },
				],
				catalogSectionStarts: [0],
				license: [[{ text: "Copyright (c) 2026", tone: "body" }]],
			}}
			terminalProfile="standard"
		/>,
	).lastFrame() ?? "";

describe("ScreenView", () => {
	it("tells under the map that a held rest was stopped, and how to go on", () => {
		const notice = "休むときは1回ずつ押してください";
		expect(renderScreen({ kind: "playing" }, true)).toContain(notice);
		expect(renderScreen({ kind: "playing" })).not.toContain(notice);
	});

	it("draws the title on its own", () => {
		const frame = renderScreen({ kind: "title", cursor: 0 });
		expect(frame).toContain("はじめから");
		expect(frame).not.toContain("💓");
	});

	it("draws the manual opened mid-run in the map's place, under the status bar", () => {
		const frame = renderScreen({
			kind: "manual",
			page: 0,
			returnTo: "playing",
		});
		expect(frame).toContain("操作方法");
		expect(frame).toContain("💓");
		/* the one page is the last, so it ends with the run's seed */
		expect(frame).toContain("この冒険のシード: 1");
	});

	it("leaves the seed off the manual opened from the title", () => {
		expect(
			renderScreen({ kind: "manual", page: 0, returnTo: "title" }),
		).not.toContain("シード");
	});

	it("draws the 図鑑 opened from the title without a run around it", () => {
		const frame = renderScreen({ kind: "catalog", page: 0, returnTo: "title" });
		expect(frame).toContain("図鑑: 敵 (1/2)");
		expect(frame).toContain("🧟 ゾンビ");
		expect(frame).not.toContain("💓");
	});

	it("draws the license on its own, with no run around it", () => {
		const frame = renderScreen({ kind: "license", page: 0 });
		expect(frame).toContain("ライセンス");
		expect(frame).toContain("Copyright (c) 2026");
		expect(frame).not.toContain("💓");
	});

	it("draws the 図鑑's cover with its sections, the picked one marked", () => {
		const frame = renderScreen({
			kind: "catalog-cover",
			cursor: 1,
			returnTo: "title",
		});
		expect(frame).toContain("敵        26種");
		expect(frame).toContain("» アイテム  64種 «");
		expect(frame).not.toContain("💓");
	});

	it("draws a death's tombstone on its own", () => {
		const frame = renderScreen({ kind: "game-end", page: 0 });
		expect(frame).toContain("安らかに眠れ");
		expect(frame).toContain("ゆうやみ");
		expect(frame).toContain("トロルに倒された");
		expect(frame).toContain("ランキングへ");
		expect(frame).toContain("この冒険のシード: 1");
		expect(frame).not.toContain("💓");
	});

	it("draws the ranking on its own, the run that just ended marked", () => {
		const frame = renderScreen({ kind: "ranking", afterRun: true });
		expect(frame).toContain("ランキング");
		expect(frame).toMatch(/🥇 +1234 +ゆうやみ +🧌 B12Fでトロルに倒された/);
		expect(frame).not.toContain("💓");
	});

	it("asks before quitting, over the map", () => {
		expect(renderScreen({ kind: "confirming-quit" })).toContain(
			"本当にやめますか",
		);
	});

	it("tells how to go on once the run has ended", () => {
		expect(renderScreen({ kind: "run-ended" })).toContain(
			"何かキーを押すと次へ",
		);
	});
});
