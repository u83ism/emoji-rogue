import { Text } from "ink";
import { render } from "ink-testing-library";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../../../game/initialState.ts";
import type { GameState, HeldItem } from "../../../game/state.ts";
import { at } from "../../../indexing.ts";
import { formatEvent } from "../../i18n/ja/eventMessages.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { type GameNotice, GameView, type InventoryView } from "./gameView.tsx";

const state = buildDungeonGameState(80, 24, 1);
const closed: InventoryView = { phase: { kind: "closed" } };

const frameOf = (
	game: GameState,
	options: {
		readonly inventory?: InventoryView;
		readonly notices?: readonly GameNotice[];
		readonly mapOverlay?: ReactNode;
	} = {},
): string => {
	const view = render(
		<GameView
			wording={JA_WORDING}
			state={game}
			inventory={options.inventory ?? closed}
			notices={options.notices ?? []}
			mapOverlay={options.mapOverlay}
			mapWidth={game.width}
			mapHeight={game.height}
			terminalProfile="standard"
		/>,
	);
	const text = view.lastFrame() ?? "";
	view.unmount();
	return text;
};

describe("GameView", () => {
	it("shows only the last three log lines", () => {
		const events = [1, 2, 3, 4].map((damage) => ({
			type: "player-flamed" as const,
			payload: { damage },
		}));
		const text = frameOf({ ...state, events });
		expect(text).not.toContain(formatEvent(at(events, 0), [], undefined));
		for (const event of events.slice(1)) {
			expect(text).toContain(formatEvent(event, [], undefined));
		}
	});

	it("draws the overlay in the map's place", () => {
		expect(frameOf(state, { mapOverlay: <Text>OVERLAY-HERE</Text> })).toContain(
			"OVERLAY-HERE",
		);
	});

	it("keeps the map in view while a throw asks its direction", () => {
		const weapon: HeldItem = {
			itemId: 1,
			kind: "weapon",
			equipped: false,
			cursed: false,
			weaponKind: "dagger",
			hitBonus: 0,
			damageBonus: 0,
			quantity: 2,
		};
		const verbs = {
			kind: "verbs" as const,
			item: weapon,
			cursor: 1,
			listCursor: 0,
		};
		const map = frameOf(state);
		const asking = frameOf(
			{ ...state, inventory: [weapon] },
			{
				inventory: { phase: { kind: "direction", item: weapon, back: verbs } },
				notices: [{ text: "セーブしました", color: "cyan" }],
			},
		);
		expect(asking).toContain(at(map.split("\n"), 2));
		expect(asking).toMatch(/どの方向に投げますか[\s\S]*セーブしました/);
		expect(asking).not.toContain("持ち物(");
	});

	it("shows system notices", () => {
		expect(
			frameOf(state, { notices: [{ text: "セーブしました", color: "cyan" }] }),
		).toContain("セーブしました");
	});

	it("shows a notice's choices after its text, then the key hint", () => {
		const frame = frameOf(state, {
			notices: [
				{
					text: "階段です。",
					color: "cyan",
					choices: {
						labels: ["下りる", "下りない"],
						cursor: 0,
						hint: "Escで下りない",
					},
				},
			],
		});
		expect(frame).toContain("階段です。");
		expect(frame).toMatch(/下りる.*下りない.*Escで下りない/);
	});

	it("shows the score summary once the run has ended", () => {
		const playing = frameOf(state);
		const ended = frameOf({ ...state, status: "dead" });
		expect(ended.split("\n").length).toBeGreaterThan(
			playing.split("\n").length,
		);
	});
});
