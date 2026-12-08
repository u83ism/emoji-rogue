import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { WORDINGS } from "../../i18n/wording.ts";
import { hasRuleAbove, TitleMenu } from "./titleMenu.tsx";
import { listTitleMenu } from "./titleSteps.ts";

describe("hasRuleAbove", () => {
	it("rules off the groups: the adventure, things to look at, the rest", () => {
		const items = listTitleMenu(true, true);
		const ruled = items.filter((_, index) => hasRuleAbove(items, index));
		expect(ruled).toEqual(["manual", "language"]);
	});
});

describe("TitleMenu", () => {
	it("puts each item behind its emoji and marks the selected one", () => {
		const frame =
			render(
				<TitleMenu
					items={listTitleMenu(false, false)}
					cursor={1}
					selectedColor="#ffffff"
					terminalProfile="standard"
					wording={WORDINGS.en}
				/>,
			).lastFrame() ?? "";
		const lines = frame.split("\n").map((line) => line.trimEnd());
		expect(lines).toEqual([
			"  🚪 New game",
			"────────────────",
			"» 🎮 Controls «",
			"  📖 Encyclopedia",
			"  🏆 Ranking",
			"────────────────",
			"  🌐 Language",
			"  📄 License",
			"  👋 Quit",
		]);
	});
});
