import { render } from "ink-testing-library";
import { describe, expect, it, vi } from "vitest";
import type { SavedRun } from "../../game/format/saveFormat.ts";
import type { Platform } from "../platform/platform.ts";
import { App } from "./app.tsx";

const ENTER = "\r";

const buildPlatform = (leaveTo: Platform["leaveTo"]) => {
	const saves: SavedRun[] = [];
	const platform: Platform = {
		terminalProfile: "standard",
		loadLanguage: () => "ja",
		saveLanguage: () => {},
		seed: 42,
		loadSave: () => ({ kind: "none" }),
		saveGame: (run) => {
			saves.push(run);
		},
		deleteSave: () => {},
		loadReplay: () => undefined,
		saveReplay: () => {},
		leaveTo,
		readLicenseText: () => "Copyright (c) 2026",
		loadPlayerName: () => undefined,
		savePlayerName: () => {},
		loadRanking: () => [],
		saveRanking: () => {},
	};
	return { platform, saves };
};

/** Ink reads keys asynchronously; give each one a moment to land. */
const press = async (
	stdin: { write: (data: string) => void },
	key: string,
): Promise<void> => {
	stdin.write(key);
	await new Promise((resolve) => setTimeout(resolve, 80));
};

/** A run comes on screen with the floor's name over the map (floorArrivalView.tsx); a key ends it. */
const skipArrival = (stdin: { write: (data: string) => void }) =>
	press(stdin, " ");

/** The ending's pages and the ranking after a run bring their words in (gameEnd/reveal.ts); a key shows them all. */
const skipReveal = (stdin: { write: (data: string) => void }) =>
	press(stdin, " ");

describe("App", () => {
	it("starts the seeded dungeon right away, skipping the title", () => {
		const { platform } = buildPlatform("exit");
		const view = render(<App platform={platform} />);
		expect(view.lastFrame()).not.toContain("はじめから");
		view.unmount();
	});

	it("on a platform that leaves to the title, S saves and offers つづきから", async () => {
		const { platform, saves } = buildPlatform("title");
		const view = render(<App platform={platform} />);
		await skipArrival(view.stdin);
		await press(view.stdin, "S");
		expect(saves).toHaveLength(1);
		expect(saves[0]?.state.status).toBe("playing");
		/* the replay rides along, without the save itself */
		expect(saves[0]?.replay).toEqual({
			width: 80,
			height: 24,
			seed: 42,
			actions: [],
		});
		await vi.waitFor(() => expect(view.lastFrame()).toContain("つづきから"));
		await press(view.stdin, "\u001B[B");
		await press(view.stdin, ENTER);
		await vi.waitFor(() =>
			expect(view.lastFrame()).not.toContain("つづきから"),
		);
		view.unmount();
	});

	it("on a platform that exits, S saves and shows セーブしました before the app ends", async () => {
		const { platform, saves } = buildPlatform("exit");
		const view = render(<App platform={platform} />);
		await skipArrival(view.stdin);
		await press(view.stdin, "S");
		expect(saves).toHaveLength(1);
		const frames = view.frames.filter((frame) => frame.trim() !== "");
		expect(frames.at(-1)).toContain("セーブしました");
		view.unmount();
	});

	it("shows the floor's name as the run comes on screen, and a key ends it without being played", async () => {
		const { platform, saves } = buildPlatform("title");
		const view = render(<App platform={platform} />);
		expect(view.lastFrame()).toContain("地 下 １ 階");
		await press(view.stdin, "S");
		expect(saves).toHaveLength(0);
		expect(view.lastFrame()).not.toContain("地 下 １ 階");
		view.unmount();
	});

	it("on a platform that leaves to the title, やめる stays on the title", async () => {
		const platform: Platform = {
			...buildPlatform("title").platform,
			seed: undefined,
		};
		const view = render(<App platform={platform} />);
		/* down to やめる, the menu's last item */
		for (let i = 0; i < 6; i++) {
			await press(view.stdin, "\u001B[B");
		}
		await press(view.stdin, ENTER);
		expect(view.lastFrame()).toContain("はじめから");
		view.unmount();
	});

	it("takes a pasted seed without setting off on its line break", async () => {
		const platform: Platform = {
			...buildPlatform("title").platform,
			seed: undefined,
		};
		const view = render(<App platform={platform} />);
		await press(view.stdin, ENTER);
		await press(view.stdin, "\u001B[B");
		await press(view.stdin, "この冒険のシード: 1764729600000\r\n");
		expect(view.lastFrame()).toContain("冒険の準備");
		expect(view.lastFrame()).toContain("シード: 1764729600000");
		view.unmount();
	});

	it("switches to the language chosen on the title's language screen, and keeps it", async () => {
		const saved: string[] = [];
		const platform: Platform = {
			...buildPlatform("title").platform,
			seed: undefined,
			saveLanguage: (language) => {
				saved.push(language);
			},
		};
		const view = render(<App platform={platform} />);
		/* down to 言語(Language): はじめから, 操作方法, 図鑑, ランキング, then it */
		for (let i = 0; i < 4; i++) {
			await press(view.stdin, "\u001B[B");
		}
		await press(view.stdin, ENTER);
		expect(view.lastFrame()).toContain(
			"日本語以外はClaudeを利用して翻訳しています",
		);
		await press(view.stdin, "\u001B[B");
		await press(view.stdin, ENTER);
		expect(view.lastFrame()).toContain("New game");
		expect(saved).toEqual(["en"]);
		view.unmount();
	});

	it("plays the last replay from the title's リプレイ, and Esc leaves it", async () => {
		const platform: Platform = {
			...buildPlatform("title").platform,
			seed: undefined,
			loadReplay: () => ({
				width: 80,
				height: 24,
				seed: 42,
				actions: [{ type: "wait" }, { type: "search" }],
			}),
		};
		const view = render(<App platform={platform} />);
		expect(view.lastFrame()).toContain("リプレイ");
		for (let i = 0; i < 4; i++) {
			await press(view.stdin, "[B");
		}
		await press(view.stdin, ENTER);
		await vi.waitFor(() =>
			expect(view.lastFrame()).toContain("リプレイの終わりです(2手)"),
		);
		await press(view.stdin, "");
		await vi.waitFor(() => expect(view.lastFrame()).toContain("はじめから"));
		view.unmount();
	});

	it("records a quit run and shows the ranking, then the title", async () => {
		const rankings: unknown[] = [];
		const platform: Platform = {
			...buildPlatform("title").platform,
			saveRanking: (ranking) => {
				rankings.push(ranking);
			},
		};
		const view = render(<App platform={platform} />);
		await skipArrival(view.stdin);
		await press(view.stdin, "Q");
		await press(view.stdin, "y");
		/* the key hint stands from the start; the page's words come in */
		await vi.waitFor(() =>
			expect(view.lastFrame()).toContain("何かキーを押すとランキングへ"),
		);
		await skipReveal(view.stdin);
		expect(view.lastFrame()).toContain("B1Fで冒険をやめた");
		/* a run with no gold scores 0, which never ranks */
		expect(rankings).toEqual([[]]);
		await press(view.stdin, ENTER);
		await vi.waitFor(() => expect(view.lastFrame()).toContain("🏆 ランキング"));
		await skipReveal(view.stdin);
		await press(view.stdin, ENTER);
		await vi.waitFor(() => expect(view.lastFrame()).toContain("はじめから"));
		view.unmount();
	});
});
