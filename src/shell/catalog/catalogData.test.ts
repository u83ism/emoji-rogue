import { describe, expect, it } from "vitest";
import { ITEM_KIND_VALUES, TRAP_KIND_VALUES } from "../../game/events.ts";
import { TRAP_CATALOG, toItemDrawShare } from "./catalogData.ts";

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

describe("TRAP_CATALOG", () => {
	it("describes every trap", () => {
		for (const kind of TRAP_KIND_VALUES) {
			expect(TRAP_CATALOG[kind].effect.length).toBeGreaterThan(0);
		}
	});
});
