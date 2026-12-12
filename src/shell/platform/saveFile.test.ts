import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../../game/initialState.ts";
import {
	deleteSavedGame,
	loadSavedGameState,
	saveGameState,
} from "./saveFile.ts";

let testDirectory: string;
let testFilePath: string;

beforeEach(() => {
	testDirectory = mkdtempSync(join(tmpdir(), "emoji-rogue-save-"));
	testFilePath = join(testDirectory, "save.json");
});

afterEach(() => {
	rmSync(testDirectory, { recursive: true, force: true });
});

describe("saveGameState / loadSavedGameState / deleteSavedGame", () => {
	it("round-trips a state and keeps the file until it is resumed", () => {
		const run = {
			state: buildDungeonGameState(40, 20, 7),
			replay: { width: 40, height: 20, seed: 7, actions: [] },
		};
		saveGameState(run, testFilePath);
		expect(existsSync(testFilePath)).toBe(true);

		expect(loadSavedGameState(testFilePath)).toEqual({ kind: "loaded", run });
		/* the title only offers つづきから — はじめから must not lose the save */
		expect(existsSync(testFilePath)).toBe(true);
		deleteSavedGame(testFilePath);
		expect(loadSavedGameState(testFilePath)).toEqual({ kind: "none" });
	});

	it("creates missing directories on save", () => {
		const nested = join(testDirectory, "deeper", "save.json");
		saveGameState(
			{ state: buildDungeonGameState(40, 20, 7), replay: undefined },
			nested,
		);
		expect(existsSync(nested)).toBe(true);
	});

	it("reports a corrupted save file, consumes it, and starts fresh", () => {
		writeFileSync(testFilePath, "{broken", "utf8");
		expect(loadSavedGameState(testFilePath)).toEqual({ kind: "corrupted" });
		expect(existsSync(testFilePath)).toBe(false); /* no retry loop next boot */
	});

	it("reports no save when no save file exists", () => {
		expect(loadSavedGameState(testFilePath)).toEqual({ kind: "none" });
	});
});
