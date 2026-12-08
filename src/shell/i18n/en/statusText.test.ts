import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import {
	formatFloorLabel,
	formatLevelLabel,
	formatPlayerStrength,
} from "./statusText.ts";

describe("status bar labels", () => {
	it("words the level, experience and strength as status() does", () => {
		expect(formatFloorLabel(5)).toBe("Level 5");
		expect(formatLevelLabel(3)).toBe("Exp 3");
		const state = {
			...buildArenaGameState(10, 10, 1),
			playerStrength: 14,
			playerMaxStrength: 17,
		};
		expect(formatPlayerStrength(state)).toBe("14(17)");
	});
});
