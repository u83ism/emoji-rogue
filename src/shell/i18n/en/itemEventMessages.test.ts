import { describe, expect, it } from "vitest";
import { formatItemUseEvent } from "./itemEventMessages.ts";

describe("formatItemUseEvent", () => {
	it("names what was drunk as the player knows it", () => {
		expect(
			formatItemUseEvent(
				{ type: "player-healed", payload: { by: "heal-potion", amount: 5 } },
				[],
			),
		).toBe("You drink an unknown potion. You begin to feel better (+5 HP)");
		expect(
			formatItemUseEvent(
				{ type: "player-healed", payload: { by: "heal-potion", amount: 5 } },
				["heal-potion"],
			),
		).toBe("You drink a potion of healing. You begin to feel better (+5 HP)");
	});

	it("words picking up as original Rogue's 'you now have'", () => {
		expect(
			formatItemUseEvent(
				{ type: "item-picked-up", payload: { kind: "food-ration" } },
				[],
			),
		).toBe("You now have a ration of food");
	});
});
