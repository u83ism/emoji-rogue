import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../../../game/initialState.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { listSaleLines, SalesPage, VictoryPage } from "./victoryPages.tsx";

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

describe("VictoryPage / SalesPage", () => {
	it("congratulates, then shows the total", () => {
		expect(
			render(
				<VictoryPage wording={JA_WORDING} terminalProfile="standard" />,
			).lastFrame(),
		).toContain("生還!");
		expect(
			render(
				<SalesPage wording={JA_WORDING} state={wonState} score={2000} />,
			).lastFrame(),
		).toContain("合計 2000 ゴールド");
	});
});
