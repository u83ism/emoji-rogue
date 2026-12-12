import { render } from "ink-testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JA_WORDING } from "../../i18n/wording.ts";
import { buildTitleLogoRows, TITLE_LOGO_CELL_COUNT } from "./titleLogo.ts";
import { TitleScreen } from "./titleScreen.tsx";

/** The logo's last row once every tile is laid. */
const BUILT_LAST_ROW = (
	buildTitleLogoRows(TITLE_LOGO_CELL_COUNT, "standard").at(-1) ?? ""
).trimEnd();

describe("TitleScreen", () => {
	it("marks the selected item and offers つづきから only with a save", () => {
		const withSave =
			render(
				<TitleScreen
					wording={JA_WORDING}
					cursor={1}
					hasSave
					hasReplay={false}
					notice={undefined}
					width={80}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(withSave).toContain("» 🔖 つづきから «");
		const withoutSave =
			render(
				<TitleScreen
					wording={JA_WORDING}
					cursor={0}
					hasSave={false}
					hasReplay={false}
					notice={undefined}
					width={80}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(withoutSave).toContain("» 🚪 はじめから «");
		expect(withoutSave).not.toContain("つづきから");
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("lays the logo tile by tile", async () => {
		vi.useFakeTimers();
		const view = render(
			<TitleScreen
				wording={JA_WORDING}
				cursor={0}
				hasSave={false}
				hasReplay={false}
				notice={undefined}
				width={80}
				terminalProfile="standard"
			/>,
		);
		expect(view.lastFrame()).not.toContain("🧿");
		expect(view.lastFrame()).not.toContain(BUILT_LAST_ROW);
		/* stop once the logo is built: the selected item's pulse keeps re-rendering
		   forever, and rendering 5 s of it at once took most of the 5 s test timeout */
		for (
			let elapsed = 0;
			elapsed < 5000 && !(view.lastFrame() ?? "").includes(BUILT_LAST_ROW);
			elapsed += 400
		) {
			await vi.advanceTimersByTimeAsync(400);
		}
		expect(view.lastFrame()).toContain("🧿🧿🧿🧿");
		expect(view.lastFrame()).toContain(BUILT_LAST_ROW);
		view.unmount();
		/* ~38 real Ink renders: 1.4 s alone, over 3 s in a full parallel run */
	}, 15_000);

	it("shows the whole logo at once when the cursor moves", async () => {
		const props = {
			hasSave: false,
			hasReplay: false,
			notice: undefined,
			width: 80,
			terminalProfile: "standard" as const,
		};
		const view = render(
			<TitleScreen wording={JA_WORDING} cursor={0} {...props} />,
		);
		const framesBefore = view.frames.length;
		view.rerender(<TitleScreen wording={JA_WORDING} cursor={1} {...props} />);
		await vi.waitFor(() => expect(view.lastFrame()).toContain(BUILT_LAST_ROW));
		/* already whole in the first frame drawn with the moved cursor, not a frame later */
		expect(view.frames.slice(framesBefore)[0]).toContain(BUILT_LAST_ROW);
		view.unmount();
	});

	it("shows a notice under the menu", () => {
		const frame =
			render(
				<TitleScreen
					wording={JA_WORDING}
					cursor={0}
					hasSave={false}
					hasReplay={false}
					notice="読み込めませんでした"
					width={80}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(frame).toContain("読み込めませんでした");
	});
});
