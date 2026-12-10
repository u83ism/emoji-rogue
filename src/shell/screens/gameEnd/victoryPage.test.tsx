import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../../i18n/wording.ts";
import { VictoryPage } from "./victoryPage.tsx";

const renderVictory = (revealProgress: number): string =>
	render(
		<VictoryPage
			wording={JA_WORDING}
			terminalProfile="standard"
			revealProgress={revealProgress}
		/>,
	).lastFrame() ?? "";

describe("VictoryPage", () => {
	it("congratulates between two banners", () => {
		const frame = renderVictory(1);
		expect(frame).toContain("生還!");
		expect(
			frame.split("\n").filter((line) => line.includes("🧿")),
		).toHaveLength(2);
	});

	it("brings the words and the banners' tiles in from the top-left", () => {
		expect(renderVictory(0)).not.toMatch(/[^\s]/u);
		const halfway = renderVictory(0.5);
		expect(halfway).toContain("生還!");
		expect(halfway).toContain("🧿");
		expect(halfway).not.toContain("戦士ギルド");
	});
});
