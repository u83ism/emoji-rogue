import { render } from "ink-testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildTitleLogoRows, TITLE_LOGO_CELL_COUNT } from "./titleLogo.js";
import { SetupScreen, TitleScreen } from "./titleScreen.js";

/** The logo's last row once every tile is laid. */
const BUILT_LAST_ROW = (
	buildTitleLogoRows(TITLE_LOGO_CELL_COUNT, "standard").at(-1) ?? ""
).trimEnd();

describe("TitleScreen", () => {
	it("marks the selected item and offers つづきから only with a save", () => {
		const withSave =
			render(
				<TitleScreen
					cursor={1}
					hasSave
					notice={undefined}
					width={80}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(withSave).toContain("» つづきから «");
		const withoutSave =
			render(
				<TitleScreen
					cursor={0}
					hasSave={false}
					notice={undefined}
					width={80}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(withoutSave).toContain("» はじめから «");
		expect(withoutSave).not.toContain("つづきから");
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("lays the logo tile by tile", async () => {
		vi.useFakeTimers();
		const view = render(
			<TitleScreen
				cursor={0}
				hasSave={false}
				notice={undefined}
				width={80}
				terminalProfile="standard"
			/>,
		);
		expect(view.lastFrame()).not.toContain("💎");
		expect(view.lastFrame()).not.toContain(BUILT_LAST_ROW);
		await vi.advanceTimersByTimeAsync(5000);
		expect(view.lastFrame()).toContain("💎💎💎💎");
		expect(view.lastFrame()).toContain(BUILT_LAST_ROW);
		view.unmount();
	});

	it("shows the whole logo at once when the cursor moves", async () => {
		const props = {
			hasSave: false,
			notice: undefined,
			width: 80,
			terminalProfile: "standard" as const,
		};
		const view = render(<TitleScreen cursor={0} {...props} />);
		view.rerender(<TitleScreen cursor={1} {...props} />);
		await vi.waitFor(() => expect(view.lastFrame()).toContain(BUILT_LAST_ROW));
		view.unmount();
	});

	it("shows a notice under the menu", () => {
		const frame =
			render(
				<TitleScreen
					cursor={0}
					hasSave={false}
					notice="読み込めませんでした"
					width={80}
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
