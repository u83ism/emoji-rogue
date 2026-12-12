import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import { JA_WORDING } from "../../i18n/wording.ts";
import { StatusBar } from "./statusBar.tsx";

describe("StatusBar", () => {
	it('shows the hunger stage by name, "普通" while fed — never the food number', () => {
		const base = buildArenaGameState(9, 3, 1);
		const fed =
			render(<StatusBar wording={JA_WORDING} state={base} />).lastFrame() ?? "";
		expect(fed).toContain("🍖 普通");
		expect(fed).not.toContain(String(base.playerFood));
		const weak =
			render(
				<StatusBar
					wording={JA_WORDING}
					state={{ ...base, playerFood: 120, hungerStage: "weak" }}
				/>,
			).lastFrame() ?? "";
		expect(weak).toContain("🍖 衰弱");
		expect(weak).not.toContain("120");
	});

	it("shows an ice monster's freeze with the ice glyph, any other paralysis with ⚡", () => {
		const base = {
			...buildArenaGameState(9, 3, 1),
			paralyzedTurnsRemaining: 3,
		};
		const frozen =
			render(
				<StatusBar wording={JA_WORDING} state={{ ...base, frozen: true }} />,
			).lastFrame() ?? "";
		expect(frozen).toContain("🧊");
		expect(frozen).not.toContain("⚡");
		const asleep =
			render(
				<StatusBar wording={JA_WORDING} state={{ ...base, frozen: false }} />,
			).lastFrame() ?? "";
		expect(asleep).toContain("⚡");
		expect(asleep).not.toContain("🧊");
	});
});
