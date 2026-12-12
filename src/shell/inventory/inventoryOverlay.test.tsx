import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { INVENTORY_CAPACITY } from "../../game/balance.ts";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { HeldItem } from "../../game/state.ts";
import { JA_WORDING } from "../i18n/wording.ts";
import {
	formatDirectionPrompt,
	InventoryOverlay,
} from "./inventoryOverlay.tsx";
import type { InventoryPhase, VerbsPhase } from "./inventoryPhase.ts";

const longSword = (equipped: boolean): HeldItem => ({
	itemId: 1,
	kind: "weapon",
	equipped,
	cursed: false,
	weaponKind: "long-sword" as const,
	hitBonus: 1,
	damageBonus: 1,
	quantity: 1,
});

const renderOverlay = (
	inventory: readonly HeldItem[],
	phase: InventoryPhase,
	identifiedItemKinds: readonly HeldItem["kind"][] = [],
): string => {
	const state = {
		...buildArenaGameState(9, 3, 1),
		identifiedItemKinds,
		inventory,
	};
	const { lastFrame } = render(
		<InventoryOverlay wording={JA_WORDING} state={state} phase={phase} />,
	);
	return lastFrame() ?? "";
};

const verbsFor = (item: HeldItem, cursor = 0): VerbsPhase => ({
	kind: "verbs",
	item,
	cursor,
	listCursor: 0,
});

describe("InventoryOverlay", () => {
	it("shows what is typed for a nickname under its prompt", () => {
		const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
		const frame = renderOverlay([potion], {
			kind: "naming",
			verbs: verbsFor(potion),
			text: "たぶん回復",
		});
		expect(frame).toContain("呼び名を入力してください");
		expect(frame).toContain("» たぶん回復");
	});

	it("offers naming among the verbs only while the kind is unknown", () => {
		const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
		expect(renderOverlay([potion], verbsFor(potion))).toContain(
			"なまえをつける",
		);
		expect(
			renderOverlay([potion], verbsFor(potion), ["heal-potion"]),
		).not.toContain("なまえをつける");
	});

	it("draws nothing while closed", () => {
		expect(renderOverlay([], { kind: "closed" })).toBe("");
	});

	it("shows the empty message and title with a 0 fill when nothing is held", () => {
		const frame = renderOverlay([], { kind: "list", cursor: 0 });
		expect(frame).toContain("持ち物(Enterで選ぶ・Escで閉じる) 0/26");
		expect(frame).toContain("何も持っていません");
	});

	it("lists one row per held slot (no stacking) and marks the cursor's row", () => {
		const frame = renderOverlay(
			[
				{ itemId: 1, kind: "heal-potion" },
				{ itemId: 2, kind: "heal-potion" },
				{ itemId: 3, kind: "food-ration" },
			],
			{ kind: "list", cursor: 1 },
		);
		expect(frame).toContain("持ち物(Enterで選ぶ・Escで閉じる) 3/26");
		/* both are the same kind, so they show the same run color */
		const potionName = frame.match(/ {2}(\S+の薬)/)?.[1];
		expect(potionName).toBeDefined();
		expect(frame).toContain(`» ${potionName}`);
		expect(frame).toContain("  食料");
		expect(frame).not.toContain("a) ");
	});

	it("flows a full pack into two columns so all 26 rows fit the map's 20-line height", () => {
		const frame = renderOverlay(
			Array.from(
				{ length: INVENTORY_CAPACITY },
				(_unused, index): HeldItem => ({
					itemId: index + 1,
					kind: "food-ration",
				}),
			),
			{ kind: "list", cursor: 13 },
		);
		expect(frame).toContain("持ち物(Enterで選ぶ・Escで閉じる) 26/26");
		expect(frame.split("\n").length).toBeLessThanOrEqual(20);
		/* the cursor's row is the top of the right column */
		expect(frame).toMatch(/ {2}食料\s+» 食料/);
	});

	it("swaps the row list for the chosen item and its verb menu", () => {
		const weapon = longSword(false);
		const frame = renderOverlay([weapon], verbsFor(weapon, 1));
		expect(frame).toContain("長剣");
		expect(frame).toContain("  装備する");
		expect(frame).toContain("» なげる");
		expect(frame).toContain("  すてる");
		expect(frame).toContain("Enterで決める・Escで戻る");
	});

	it("reads はずす and offers no throw for the wielded weapon", () => {
		const weapon = longSword(true);
		const frame = renderOverlay([weapon], verbsFor(weapon));
		expect(frame).toContain("» はずす");
		expect(frame).not.toContain("なげる");
	});

	it("shows an equipped item's bonus with the equipped glyph", () => {
		const frame = renderOverlay([longSword(true)], { kind: "list", cursor: 0 });
		expect(frame).toContain("✅ 長剣(命中+1・ダメージ+1)");
	});

	it("shows only the potions as targets for the identify scroll", () => {
		const scroll: HeldItem = { itemId: 1, kind: "identify-potion-scroll" };
		const armor: HeldItem = {
			itemId: 3,
			kind: "armor",
			equipped: false,
			cursed: false,
			armorKind: "ring-mail" as const,
			defenseBonus: 1,
			rustProtected: false,
		};
		const frame = renderOverlay(
			[scroll, { itemId: 2, kind: "heal-potion" }, armor],
			{ kind: "targets", verbs: verbsFor(scroll), cursor: 0 },
			["heal-potion"],
		);
		expect(frame).toContain("対象を選んでください(Enterで決める・Escで戻る)");
		expect(frame).toContain("» 回復薬");
		expect(frame).not.toContain("リングメイル");
		expect(frame).not.toContain("持ち物(");
	});

	it("draws nothing while a direction is asked, leaving the map in view", () => {
		const weapon = longSword(false);
		const frame = renderOverlay([weapon], {
			kind: "direction",
			item: weapon,
			back: verbsFor(weapon, 1),
		});
		expect(frame).toBe("");
	});
});

describe("InventoryOverlay on the t key's list", () => {
	it("lists the weapons that can be thrown under its prompt", () => {
		const frame = renderOverlay(
			[longSword(true), { ...longSword(false), itemId: 2 }],
			{ kind: "throwables", cursor: 0 },
		);
		expect(frame).toContain("どれを投げますか");
		expect(frame.split("長剣").length).toBe(2);
	});

	it("says so when nothing can be thrown", () => {
		expect(
			renderOverlay([longSword(true)], { kind: "throwables", cursor: 0 }),
		).toContain("投げられる物を持っていません");
	});
});

describe("formatDirectionPrompt", () => {
	const state = buildArenaGameState(9, 3, 1);

	it("names the weapon, then asks which way to throw it", () => {
		const weapon = longSword(false);
		const prompt = formatDirectionPrompt(
			{ kind: "direction", item: weapon, back: verbsFor(weapon, 1) },
			{ ...state, inventory: [weapon] },
			JA_WORDING,
		);
		expect(prompt).toContain("長剣");
		expect(prompt).toContain("どの方向に投げますか");
	});

	it("asks which way to zap for a wand", () => {
		const wand: HeldItem = {
			itemId: 3,
			kind: "magic-missile-wand",
			charges: 3,
		};
		const prompt = formatDirectionPrompt(
			{ kind: "direction", item: wand, back: verbsFor(wand, 0) },
			{ ...state, inventory: [wand] },
			JA_WORDING,
		);
		expect(prompt).toContain("どの方向に振りますか");
	});
});
