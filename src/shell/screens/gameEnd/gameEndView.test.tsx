import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../../../game/initialState.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { GameEndView } from "./gameEndView.tsx";

const killedEntry: RankingEntry = {
	score: 0,
	playerName: "ゆうやみ",
	outcome: "killed",
	floor: 1,
	deathCause: "hunger",
	endedAt: Date.UTC(2026, 11, 3),
};

describe("GameEndView", () => {
	it("lines the vscode tombstone's top edge up with its sides", () => {
		const lines = (
			render(
				<GameEndView
					wording={JA_WORDING}
					page="tombstone"
					isLastPage
					entry={killedEntry}
					state={buildDungeonGameState(80, 24, 7)}
					width={80}
					height={24}
					terminalProfile="vscode"
					revealProgress={1}
				/>,
			).lastFrame() ?? ""
		)
			.split("\n")
			.filter((line) => line.includes("🪦"));
		// the top edge is indented two tiles, the next row one, the rest none
		const [topEdge, shoulder, side] = lines.map((line) => line.indexOf("🪦"));
		expect(shoulder).toBe((topEdge ?? 0) - 2);
		expect(side).toBe((topEdge ?? 0) - 4);
		expect(side).toBe((80 - 28) / 2);
	});
});
