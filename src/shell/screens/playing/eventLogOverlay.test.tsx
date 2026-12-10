import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../game/events.ts";
import { buildArenaGameState } from "../../../game/initialState.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { EventLogOverlay } from "./eventLogOverlay.tsx";

const renderLog = (events: readonly GameEvent[]): string => {
	const state = { ...buildArenaGameState(9, 3, 1), events };
	const view = render(<EventLogOverlay wording={JA_WORDING} state={state} />);
	const frame = view.lastFrame() ?? "";
	view.unmount();
	return frame;
};

describe("EventLogOverlay", () => {
	it("says nothing has happened yet on an empty log", () => {
		const frame = renderLog([]);
		expect(frame).toContain("ログ(古い順。Escで戻る)");
		expect(frame).toContain("まだ何も起きていません");
	});

	it("lists every retained event oldest first, not just the last three", () => {
		const frame = renderLog([
			{ type: "floor-descended", payload: { floor: 2 } },
			{ type: "enemy-hit", payload: { target: "orc", damage: 3 } },
			{ type: "player-hit", payload: { by: "orc", damage: 2 } },
			{ type: "player-hit", payload: { by: "bat", damage: 1 } },
			{ type: "player-hit", payload: { by: "orc", damage: 4 } },
		]);
		const lines = frame.split("\n");
		const descended = lines.findIndex((line) => line.includes("2階に降りた"));
		const ownBlow = lines.findIndex((line) =>
			line.includes("オークに3のダメージを与えた"),
		);
		expect(descended).toBeGreaterThan(0);
		expect(ownBlow).toBe(descended + 1);
		/* the player's own blow is still there under three hits taken */
		expect(frame).toContain("オークから4のダメージを受けた");
		expect(frame).toContain("コウモリから1のダメージを受けた");
	});

	it("fills the map's height whatever the log's length, so nothing below shifts", () => {
		expect(renderLog([]).split("\n").length).toBe(24);
	});
});
