import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadPlayerName, savePlayerName } from "./rankingFile.js";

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
