import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import {
	formatFloorLabel,
	formatLevelLabel,
	formatPlayerStrength,
} from "./statusText.ts";

describe("status bar labels", () => {
	it("words the floor and the level", () => {
		expect(formatFloorLabel(5)).toBe("5F");
		expect(formatLevelLabel(3)).toBe("Lv.3");
	});

	it("shows strength beside its run maximum", () => {
		const state = {
			...buildArenaGameState(10, 10, 1),
			playerStrength: 14,
			playerMaxStrength: 17,
		};
		expect(formatPlayerStrength(state)).toBe("14/17");
	});
});
