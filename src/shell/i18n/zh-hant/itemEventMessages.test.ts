import { describe, expect, it } from "vitest";
import { formatItemUseEvent } from "./itemEventMessages.ts";

describe("formatItemUseEvent", () => {
	it("names what was drunk as the player knows it", () => {
		expect(
			formatItemUseEvent(
				{ type: "player-healed", payload: { by: "heal-potion", amount: 5 } },
				["heal-potion"],
			),
		).toBe("喝了治療藥水。HP恢復了5");
	});
});
