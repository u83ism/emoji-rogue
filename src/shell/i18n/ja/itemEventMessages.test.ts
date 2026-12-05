import { describe, expect, it } from "vitest";
import { EQUIPMENT_NAMES, ITEM_NAMES } from "./gameNames.ts";
import { formatItemUseEvent } from "./itemEventMessages.ts";

describe("formatItemUseEvent", () => {
	it("names what was drunk as the player knows it", () => {
		const healed = {
			type: "player-healed",
			payload: { by: "heal-potion", amount: 5 },
		} as const;
		expect(formatItemUseEvent(healed, [])).toBe(
			"未鑑定の薬を飲んだ。HPが5回復した",
		);
		expect(formatItemUseEvent(healed, ["heal-potion"])).toBe(
			`${ITEM_NAMES["heal-potion"]}を飲んだ。HPが5回復した`,
		);
	});

	it("says so when healing found HP already full", () => {
		expect(
			formatItemUseEvent(
				{ type: "player-healed", payload: { by: "heal-potion", amount: 0 } },
				["heal-potion"],
			),
		).toBe(`${ITEM_NAMES["heal-potion"]}を飲んだが、HPは満タンだった`);
	});

	it("names a picked-up weapon by which one it is", () => {
		expect(
			formatItemUseEvent(
				{
					type: "item-picked-up",
					payload: { kind: "weapon", variant: "mace" },
				},
				[],
			),
		).toBe(`${EQUIPMENT_NAMES.mace}を拾った`);
	});

	it("shows an equipped weapon's bonuses with their signs", () => {
		const line = formatItemUseEvent(
			{
				type: "weapon-equipped",
				payload: { weaponKind: "mace", hitBonus: 1, damageBonus: -1 },
			},
			[],
		);
		expect(line).toContain(EQUIPMENT_NAMES.mace);
		expect(line).toContain("+1");
		expect(line).toContain("-1");
	});
});
