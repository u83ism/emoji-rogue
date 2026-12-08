import { describe, expect, it } from "vitest";
import { ARMOR_KIND_VALUES, WEAPON_KIND_VALUES } from "../../game/events.ts";
import { EQUIPMENT_NAMES } from "../i18n/ja/gameNames.ts";
import { JA_WORDING } from "../i18n/wording.ts";
import { buildEquipmentSection } from "./equipmentSection.ts";

const section = buildEquipmentSection(
	JA_WORDING,
	JA_WORDING.catalogText.CATALOG_TEXT,
);
const rows = section
	.split("\n")
	.filter((line) => line.startsWith("| ") && !line.startsWith("| 絵文字"));

describe("buildEquipmentSection", () => {
	it("has a weapons and an armor heading", () => {
		expect(section).toContain("## 武器の種類");
		expect(section).toContain("## 防具の種類");
	});

	it("has one row per weapon and per armor, each named", () => {
		expect(rows).toHaveLength(
			WEAPON_KIND_VALUES.length + ARMOR_KIND_VALUES.length,
		);
		for (const kind of [...WEAPON_KIND_VALUES, ...ARMOR_KIND_VALUES]) {
			expect(
				rows.some((row) => row.includes(` ${EQUIPMENT_NAMES[kind]} `)),
			).toBe(true);
		}
	});

	it("notes a launcher on the arrow's throw", () => {
		const arrowRow = rows.find((row) =>
			row.includes(` ${EQUIPMENT_NAMES.arrow} `),
		);
		expect(arrowRow).toContain(`${EQUIPMENT_NAMES["short-bow"]}を装備中のみ`);
	});

	it("gives every row as many cells as its header (six)", () => {
		for (const row of rows) {
			expect(row.split("|").length - 2).toBe(6);
		}
	});
});
