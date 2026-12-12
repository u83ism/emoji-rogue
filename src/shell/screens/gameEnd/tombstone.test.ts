import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../../i18n/wording.ts";
import { calculateTextWidth } from "../textPages/pagination.ts";
import {
	buildGroundRow,
	buildTombstoneRows,
	TOMBSTONE_COLUMNS,
} from "./tombstone.ts";

const TEXT = {
	playerName: "ゆうやみ",
	gold: 1234,
	epitaph: "B12Fでトロルに倒された",
	year: 2026,
};

describe("buildTombstoneRows", () => {
	it("writes the name, gold, epitaph and year on the stone", () => {
		const rows = buildTombstoneRows(TEXT, "standard", JA_WORDING).join("\n");
		for (const words of [
			"安らかに眠れ",
			"ゆうやみ",
			"1234 ゴールド",
			"B12Fでトロルに倒された",
			"2026",
		]) {
			expect(rows).toContain(words);
		}
	});

	it("keeps every row exactly the stone's width, whatever the words", () => {
		for (const epitaph of [
			TEXT.epitaph,
			"B3Fで跳ね返った自分の杖の光線で死んだ",
		]) {
			const rows = buildTombstoneRows(
				{ ...TEXT, epitaph },
				"standard",
				JA_WORDING,
			);
			for (const row of rows) {
				expect(calculateTextWidth(row)).toBe(TOMBSTONE_COLUMNS);
			}
		}
	});

	it("lays the ground as many tiles wide as asked, two bouquets in the middle", () => {
		const ground = buildGroundRow(80);
		expect(calculateTextWidth(ground)).toBe(160);
		expect(ground).toBe(`${"🌱".repeat(38)}  💐💐  ${"🌱".repeat(38)}`);
	});

	it("stands the stone from the start, the words coming in from the top-left", () => {
		const full = buildTombstoneRows(TEXT, "standard", JA_WORDING);
		const blank = buildTombstoneRows(TEXT, "standard", JA_WORDING, 0);
		const halfway = buildTombstoneRows(TEXT, "standard", JA_WORDING, 0.5);
		const countStones = (rows: readonly string[]): number =>
			rows.join("").split("🪦").length;
		expect(countStones(blank)).toBe(countStones(full));
		expect(blank.join("")).not.toMatch(/[^🪦 ]/u);
		expect(halfway.join("\n")).toContain("安らかに眠れ");
		expect(halfway.join("\n")).not.toContain("2026");
		for (const row of halfway) {
			expect(calculateTextWidth(row)).toBe(TOMBSTONE_COLUMNS);
		}
	});

	it("pads the headstone for VS Code's terminal, which counts it one column", () => {
		const [top] = buildTombstoneRows(TEXT, "vscode", JA_WORDING);
		expect(top).toContain("🪦 🪦 ");
	});
});
