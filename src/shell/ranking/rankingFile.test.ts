import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	loadPlayerName,
	loadRanking,
	savePlayerName,
	saveRanking,
} from "./rankingFile.ts";

let testDirectory: string;

beforeEach(() => {
	testDirectory = mkdtempSync(join(tmpdir(), "emoji-rogue-ranking-"));
});

afterEach(() => {
	rmSync(testDirectory, { recursive: true, force: true });
});

describe("loadPlayerName / savePlayerName", () => {
	it("is undefined before any name was kept, then the kept one", () => {
		const filePath = join(testDirectory, "nested", "player-name.txt");
		expect(loadPlayerName(filePath)).toBeUndefined();
		savePlayerName("ゆうやみ", filePath);
		expect(loadPlayerName(filePath)).toBe("ゆうやみ");
	});

	it("treats a blank file as no name", () => {
		const filePath = join(testDirectory, "player-name.txt");
		writeFileSync(filePath, "  \n", "utf8");
		expect(loadPlayerName(filePath)).toBeUndefined();
	});
});

describe("loadRanking / saveRanking", () => {
	it("is empty before any run, then the saved list; a broken file reads as empty", () => {
		const filePath = join(testDirectory, "ranking.json");
		expect(loadRanking(filePath)).toEqual([]);
		const entry = {
			score: 1234,
			playerName: "ゆうやみ",
			outcome: "quit",
			floor: 3,
			deathCause: undefined,
			endedAt: 1,
		} as const;
		saveRanking([entry], filePath);
		expect(loadRanking(filePath)).toEqual([entry]);
		writeFileSync(filePath, "{", "utf8");
		expect(loadRanking(filePath)).toEqual([]);
	});
});
