import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { SetupScreen, TitleScreen } from "./titleScreen.js";

describe("TitleScreen", () => {
	it("marks the selected item and offers つづきから only with a save", () => {
		const withSave =
			render(
				<TitleScreen
					cursor={1}
					hasSave
					notice={undefined}
					width={80}
					height={20}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(withSave).toContain("絵文字ローグ");
		expect(withSave).toContain("▶ つづきから");
		const withoutSave =
			render(
				<TitleScreen
					cursor={0}
					hasSave={false}
					notice={undefined}
					width={80}
					height={20}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(withoutSave).toContain("▶ はじめから");
		expect(withoutSave).not.toContain("つづきから");
	});

	it("shows a notice under the menu", () => {
		const frame =
			render(
				<TitleScreen
					cursor={0}
					hasSave={false}
					notice="読み込めませんでした"
					width={80}
					height={20}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(frame).toContain("読み込めませんでした");
	});
});

describe("SetupScreen", () => {
	it("shows the typed seed, and the error once 0 was rejected", () => {
		const frame =
			render(
				<SetupScreen seedText="0" showsSeedError width={80} height={20} />,
			).lastFrame() ?? "";
		expect(frame).toContain("冒険の準備");
		expect(frame).toContain("シード: 0");
		expect(frame).toContain("1以上の数");
	});
});
