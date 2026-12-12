import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import type { GameState } from "../../../game/state.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { DiscoveriesOverlay } from "./discoveriesOverlay.tsx";

const renderDiscoveries = (overrides: Partial<GameState>): string => {
	const state = { ...buildArenaGameState(9, 3, 1), ...overrides };
	const view = render(
		<DiscoveriesOverlay wording={JA_WORDING} state={state} />,
	);
	const frame = view.lastFrame() ?? "";
	view.unmount();
	return frame;
};

describe("DiscoveriesOverlay", () => {
	it("heads a column for each family, each saying nothing is known yet", () => {
		const frame = renderDiscoveries({});
		expect(frame).toContain("発見の一覧(Escで戻る)");
		for (const heading of ["薬", "巻物", "指輪", "杖"]) {
			expect(frame).toContain(heading);
		}
		expect(frame.split("まだありません")).toHaveLength(5);
	});

	it("lists an identified kind by its real name and a nicknamed one with its nickname", () => {
		const frame = renderDiscoveries({
			identifiedItemKinds: ["heal-potion"],
			itemNicknames: [{ kind: "poison-potion", nickname: "あやしい" }],
		});
		expect(frame).toContain("回復薬");
		expect(frame).toMatch(/の薬「あやしい」/);
		expect(frame.split("まだありません")).toHaveLength(4);
	});
});
