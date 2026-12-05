import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import { formatStairsHint } from "./systemMessages.ts";

describe("formatStairsHint", () => {
	it("tells the key while the player stands on the staircase, and nothing elsewhere", () => {
		const arena = buildArenaGameState(9, 3, 1);
		const onStairs = { ...arena, stairs: { ...arena.player } };
		expect(formatStairsHint(onStairs)).toBe("階段です。Shift+.(>)で下ります");
		expect(formatStairsHint({ ...onStairs, hasAmulet: true })).toBe(
			"階段です。Shift+,(<)で上ります(Shift+.(>)で下ります)",
		);
		expect(formatStairsHint(arena)).toBeUndefined();
	});
});
