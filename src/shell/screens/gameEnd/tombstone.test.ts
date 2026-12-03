import { describe, expect, it } from "vitest";
import { calculateTextWidth } from "../textPages/pagination.js";
import { buildGroundRow, buildTombstoneRows } from "./tombstone.js";

/** 14 tiles of two columns each. */
const TOMBSTONE_COLUMNS = 28;

const TEXT = {
	playerName: "ゆうやみ",
	gold: 1234,
	epitaph: "B12Fでトロルに倒された",
	year: 2026,
};

describe("buildTombstoneRows", () => {
	it("writes the name, gold, epitaph and year on the stone", () => {
		const rows = buildTombstoneRows(TEXT, "standard").join("\n");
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
			const rows = buildTombstoneRows({ ...TEXT, epitaph }, "standard");
			for (const row of rows) {
				expect(calculateTextWidth(row)).toBe(TOMBSTONE_COLUMNS);
			}
		}
	});

	it("lays the ground as many tiles wide as asked, three bouquets in the middle", () => {
		const ground = buildGroundRow(80);
		expect(calculateTextWidth(ground)).toBe(160);
		const offering = ground.indexOf(" 💐💐💐 ");
		expect(calculateTextWidth(ground.slice(0, offering))).toBe(76);
		expect(ground.replace(" 💐💐💐 ", "")).toBe("🌱".repeat(76));
	});

	it("pads the headstone for VS Code's terminal, which counts it one column", () => {
		const [top] = buildTombstoneRows(TEXT, "vscode");
		expect(top).toContain("🪦 🪦 ");
	});
});
