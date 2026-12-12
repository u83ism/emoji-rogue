import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../../../game/initialState.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { listSaleLines, SalesPage } from "./salesPage.tsx";

const wonState = {
	...buildDungeonGameState(80, 24, 7),
	status: "won" as const,
	hasAmulet: true,
	goldCollected: 321,
};

describe("listSaleLines", () => {
	it("lists the pack by letter, then the amulet and the purse", () => {
		const lines = listSaleLines(wonState, JA_WORDING);
		expect(lines[0]).toMatch(/^a\) +\d+ {2}\S/);
		expect(lines).toHaveLength(wonState.inventory.length + 2);
		expect(lines.at(-2)).toMatch(/1000 {2}イェンダーの魔除け$/);
		expect(lines.at(-1)).toMatch(/321 {2}所持金$/);
	});
});

describe("SalesPage", () => {
	const renderSales = (revealProgress: number): string =>
		render(
			<SalesPage
				wording={JA_WORDING}
				state={wonState}
				score={2000}
				revealProgress={revealProgress}
			/>,
		).lastFrame() ?? "";

	it("shows the total under the list", () => {
		expect(renderSales(1)).toContain("合計 2000 ゴールド");
	});

	it("brings the list in from the top-left, the total last", () => {
		expect(renderSales(0)).not.toMatch(/[^\s]/u);
		const halfway = renderSales(0.5);
		expect(halfway).toContain("a)");
		expect(halfway).not.toContain("合計");
	});
});
