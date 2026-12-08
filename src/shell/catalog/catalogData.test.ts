import { describe, expect, it } from "vitest";
import { ITEM_KIND_VALUES } from "../../game/events.ts";
import { toItemDrawShare } from "./catalogData.ts";

describe("toItemDrawShare", () => {
	it("gives every item kind a share of one draw between 0 and 100 percent", () => {
		for (const kind of ITEM_KIND_VALUES) {
			const share = toItemDrawShare(kind);
			expect(share.type).toBe("share");
			if (share.type === "share") {
				expect(share.percent).toBeGreaterThanOrEqual(0);
				expect(share.percent).toBeLessThanOrEqual(100);
			}
		}
	});
});
