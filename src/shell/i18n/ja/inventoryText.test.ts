import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../../game/initialState.ts";
import type { HeldItem } from "../../../game/state.ts";
import {
	formatHeldItemLabel,
	formatInventoryTitle,
	formatItemVerbLabel,
} from "./inventoryText.ts";

describe("formatInventoryTitle", () => {
	it("appends the held count over capacity to the title", () => {
		expect(formatInventoryTitle(0)).toBe(
			"持ち物(Enterで選ぶ・Escで閉じる) 0/26",
		);
		expect(formatInventoryTitle(3)).toBe(
			"持ち物(Enterで選ぶ・Escで閉じる) 3/26",
		);
	});
});

describe("formatHeldItemLabel", () => {
	it("shows just the display name for an unequipped item", () => {
		const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
		expect(formatHeldItemLabel(potion, [])).toBe("未鑑定の薬");
	});

	it("shows just the display name for an unequipped weapon — curse/bonus stay hidden until equipped", () => {
		const weapon: HeldItem = {
			itemId: 1,
			kind: "weapon",
			equipped: false,
			cursed: true,
			weaponKind: "long-sword" as const,
			hitBonus: 3,
			damageBonus: 3,
			quantity: 1,
		};
		expect(formatHeldItemLabel(weapon, [])).toBe("長剣");
	});

	it("prefixes the equipped glyph and shows the bonus for an equipped, uncursed weapon", () => {
		const weapon: HeldItem = {
			itemId: 1,
			kind: "weapon",
			equipped: true,
			cursed: false,
			weaponKind: "long-sword" as const,
			hitBonus: 2,
			damageBonus: 2,
			quantity: 1,
		};
		expect(formatHeldItemLabel(weapon, [])).toBe("✅ 長剣(命中+2・ダメージ+2)");
	});

	it("prefixes the equipped glyph and shows the bonus for an equipped armor", () => {
		const armor: HeldItem = {
			itemId: 1,
			kind: "armor",
			equipped: true,
			cursed: false,
			armorKind: "ring-mail" as const,
			defenseBonus: 1,
			rustProtected: false,
		};
		expect(formatHeldItemLabel(armor, [])).toBe("✅ リングメイル(防御4)");
		expect(
			formatHeldItemLabel(
				{
					...armor,
					cursed: true,
					armorKind: "ring-mail" as const,
					defenseBonus: -2,
				},
				[],
			),
		).toBe("✅ リングメイル(防御1・呪い)");
	});

	it("adds a curse tag (and no bonus tag) for an equipped, cursed ring", () => {
		const ring: HeldItem = {
			itemId: 1,
			kind: "regeneration-ring",
			equipped: true,
			cursed: true,
		};
		expect(formatHeldItemLabel(ring, [])).toBe("✅ 指輪(呪い)");
	});

	it("names a ring or wand by its real name once its kind is identified, generically before", () => {
		const ring: HeldItem = {
			itemId: 1,
			kind: "regeneration-ring",
			equipped: true,
			cursed: false,
		};
		const wand: HeldItem = { itemId: 2, kind: "slow-wand", charges: 5 };
		expect(formatHeldItemLabel(ring, [])).toBe("✅ 指輪");
		expect(formatHeldItemLabel(wand, [])).toBe("杖");
		expect(formatHeldItemLabel(ring, ["regeneration-ring"])).toBe(
			"✅ 再生の指輪",
		);
		expect(formatHeldItemLabel(wand, ["slow-wand"])).toBe("鈍足の杖");
		/* identifying one ring kind leaves the others generic */
		expect(formatHeldItemLabel(ring, ["stealth-ring"])).toBe("✅ 指輪");
	});

	it("shows an unread scroll by its run's title, and by its real name once read", () => {
		const scroll: HeldItem = { itemId: 1, kind: "mapping-scroll" };
		const { appearances } = buildArenaGameState(3, 3, 1);
		expect(formatHeldItemLabel(scroll, [], appearances)).toMatch(
			/^『[ァ-ヴー]+( [ァ-ヴー]+)*』と書かれた巻物$/,
		);
		expect(formatHeldItemLabel(scroll, ["mapping-scroll"], appearances)).toBe(
			"地図の巻物",
		);
	});

	it("adds the nickname to an unidentified kind's look, and drops it once identified", () => {
		const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
		const nicknames = [
			{ kind: "heal-potion", nickname: "たぶん回復" },
		] as const;
		expect(formatHeldItemLabel(potion, [], undefined, [], nicknames)).toBe(
			"未鑑定の薬「たぶん回復」",
		);
		expect(
			formatHeldItemLabel(potion, ["heal-potion"], undefined, [], nicknames),
		).toBe("回復薬");
	});

	it("shows an unidentified potion, ring or wand by its run's color, stone or material", () => {
		const { appearances } = buildArenaGameState(3, 3, 1);
		const potion: HeldItem = { itemId: 1, kind: "poison-potion" };
		expect(formatHeldItemLabel(potion, [], appearances)).toMatch(/の薬$/);
		expect(formatHeldItemLabel(potion, [], appearances)).not.toBe("未鑑定の薬");
		const wand: HeldItem = { itemId: 2, kind: "slow-wand", charges: 3 };
		expect(formatHeldItemLabel(wand, [], appearances)).toMatch(/.+の杖$/);
	});
});

describe("an item whose numbers are known", () => {
	it("shows a wand's charges and a ring's bonus once identified (ISKNOW)", () => {
		const wand: HeldItem = { itemId: 2, kind: "slow-wand", charges: 3 };
		expect(formatHeldItemLabel(wand, ["slow-wand"], undefined, [2])).toBe(
			"鈍足の杖(残り3回)",
		);
		const ring: HeldItem = {
			itemId: 3,
			kind: "protection-ring",
			equipped: true,
			cursed: false,
			bonus: 2,
		};
		expect(formatHeldItemLabel(ring, ["protection-ring"], undefined, [3])).toBe(
			"✅ 守りの指輪(+2)",
		);
		expect(formatHeldItemLabel(wand, ["slow-wand"])).toBe("鈍足の杖");
		const sword: HeldItem = {
			itemId: 4,
			kind: "weapon",
			weaponKind: "long-sword",
			equipped: false,
			cursed: false,
			hitBonus: 1,
			damageBonus: 2,
			quantity: 1,
		};
		expect(formatHeldItemLabel(sword, [], undefined, [4])).toBe(
			"長剣(命中+1・ダメージ+2)",
		);
		const mail: HeldItem = {
			itemId: 6,
			kind: "armor",
			armorKind: "ring-mail",
			equipped: false,
			cursed: false,
			defenseBonus: 1,
			rustProtected: false,
		};
		expect(formatHeldItemLabel(mail, [], undefined, [6])).toBe(
			"リングメイル(防御4)",
		);
	});
});

describe("formatItemVerbLabel", () => {
	const weapon: HeldItem = {
		itemId: 1,
		kind: "weapon",
		equipped: false,
		cursed: false,
		weaponKind: "long-sword" as const,
		hitBonus: 1,
		damageBonus: 1,
		quantity: 1,
	};

	it("reads つかう for a consumable", () => {
		const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
		expect(formatItemVerbLabel("use", potion)).toBe("つかう");
	});

	it("reads 装備する for an unequipped weapon/armor/ring, はずす once equipped", () => {
		expect(formatItemVerbLabel("use", weapon)).toBe("装備する");
		expect(formatItemVerbLabel("use", { ...weapon, equipped: true })).toBe(
			"はずす",
		);
	});

	it("names throw and drop the same for every item", () => {
		expect(formatItemVerbLabel("throw", weapon)).toBe("なげる");
		expect(formatItemVerbLabel("drop", weapon)).toBe("すてる");
	});
});

describe("a stack of missiles", () => {
	it("shows how many the slot holds", () => {
		expect(
			formatHeldItemLabel(
				{
					itemId: 1,
					kind: "weapon",
					weaponKind: "arrow",
					equipped: false,
					cursed: false,
					hitBonus: 0,
					damageBonus: 0,
					quantity: 27,
				},
				[],
			),
		).toBe("矢×27");
	});
});
