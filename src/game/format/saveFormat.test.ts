import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../initialState.ts";
import { REPLAY_FORMAT_VERSION } from "./replayFormat.ts";
import {
	buildSaveFileContent,
	parseSaveFileContent,
	SAVE_FORMAT_VERSION,
} from "./saveFormat.ts";

const FIXTURE_DIRECTORY = new URL("./fixtures/", import.meta.url);
const FIXTURE_NAMES = readdirSync(FIXTURE_DIRECTORY).filter((name) =>
	name.endsWith(".json"),
);

/*
 * From 1.0.0 (published on npm) a player's suspended run must survive an
 * update (decided 2026-12-09). Each fixture is a real save of one
 * SAVE_FORMAT_VERSION, written by scripts/create-save-fixture.ts and never
 * edited. When SAVE_FORMAT_VERSION goes up, the old fixtures fail here
 * until parseSaveFileContent converts their format into the new one — its
 * unsupported-version branch is where that goes — and the second test
 * fails until the new format has a fixture of its own.
 */
describe("saves from every release since 1.0.0", () => {
	it.each(FIXTURE_NAMES)("still loads %s", (name) => {
		const content = readFileSync(new URL(name, FIXTURE_DIRECTORY), "utf8");
		expect(parseSaveFileContent(content).ok).toBe(true);
	});

	it("has a fixture of the current format", () => {
		expect(FIXTURE_NAMES).toContain(`save-format-${SAVE_FORMAT_VERSION}.json`);
	});
});

/**
 * The structural shape of a value: objects keep their keys, arrays collapse
 * to the shape of their first element, leaves become their typeof.
 */
const describeShape = (value: unknown): unknown => {
	if (Array.isArray(value)) {
		return value.length === 0 ? [] : [describeShape(value[0])];
	}
	if (typeof value === "object" && value !== null) {
		return Object.fromEntries(
			Object.entries(value).map(([key, field]) => [key, describeShape(field)]),
		);
	}
	return typeof value;
};

describe("save file shape guard", () => {
	it("pins the serialized shape — a change here means SAVE_FORMAT_VERSION must be bumped", () => {
		/* If this fails, the GameState/save-file shape changed. Do BOTH:
		 *   1. bump SAVE_FORMAT_VERSION in save.ts (old files must not be
		 *      half-read by a build expecting a different shape), and
		 *   2. update the expected shape below.
		 * (GameEvent payloads are pinned by validateGameState tests instead —
		 * a fresh state's event log is empty.) */
		const dungeon = buildDungeonGameState(40, 20, 42);
		/* floor 1 is usually trap-free (a 1-in-10 roll), so one is put in to pin its shape */
		const written = buildSaveFileContent({
			state: {
				...dungeon,
				traps: [{ ...dungeon.player, kind: "dart", seen: false }],
			},
			replay: {
				width: 40,
				height: 20,
				seed: 42,
				actions: [{ type: "move", payload: { direction: "west" } }],
			},
		});
		/* hiddenTiles comes out empty on floor 1 (never hidden there), so its element shape is pinned by validateGameState's tests */
		expect(describeShape(JSON.parse(written))).toEqual({
			formatVersion: "number",
			/* for reference only, never read back — adding it needed no bump */
			appVersion: "string",
			state: {
				width: "number",
				height: "number",
				terrain: [["number"]],
				explored: [["boolean"]],
				player: { x: "number", y: "number" },
				playerHp: "number",
				playerMaxHp: "number",
				playerLevel: "number",
				playerExperience: "number",
				playerStrength: "number",
				playerMaxStrength: "number",
				playerFood: "number",
				confusedTurnsRemaining: "number",
				blindTurnsRemaining: "number",
				paralyzedTurnsRemaining: "number",
				playerRunFlag: "boolean",
				nextHitConfuses: "boolean",
				frozen: "boolean",
				/* one index per kind — pinned as families here, their values by validateGameState */
				appearances: {
					potionColors: expect.any(Object),
					scrollTitles: expect.any(Object),
					ringStones: expect.any(Object),
					wandMaterials: expect.any(Object),
				},
				hasteTurnsRemaining: "number",
				hasteMoveSpent: "boolean",
				seeInvisibleTurnsRemaining: "number",
				stuckTurnsRemaining: "number",
				detectMonstersTurnsRemaining: "number",
				hallucinatingTurnsRemaining: "number",
				levitationTurnsRemaining: "number",
				enemies: [
					{
						x: "number",
						y: "number",
						kind: "string",
						hp: "number",
						maxHp: "number",
						awake: "boolean",
						speed: "string",
						held: "boolean",
						carried: [],
						mean: "boolean",
						gazeUsed: "boolean",
						confused: "boolean",
						cancelled: "boolean",
						invisible: "boolean",
					},
				],
				items: [{ x: "number", y: "number", kind: "string" }],
				/* the starting kit — describeShape samples the first entry, the wielded mace */
				inventory: [
					{
						itemId: "number",
						kind: "string",
						weaponKind: "string",
						equipped: "boolean",
						cursed: "boolean",
						hitBonus: "number",
						damageBonus: "number",
						quantity: "number",
					},
				],
				nextItemId: "number",
				identifiedItemKinds: [],
				knownItemIds: [],
				itemNicknames: [],
				sensedItems: [],
				goldPiles: [{ x: "number", y: "number", amount: "number" }],
				goldCollected: "number",
				traps: [{ x: "number", y: "number", kind: "string", seen: "boolean" }],
				hiddenTiles: [],
				hungerStage: "string",
				floor: "number",
				deepestFloor: "number",
				playerName: "string",
				seed: "number",
				turnsOnCurrentFloor: "number",
				quietTurns: "number",
				flytrapHoldDamage: "number",
				floorsWithoutFood: "number",
				wandererDelayTurns: "number",
				wandererRollTurns: "number",
				stairs: { x: "number", y: "number" },
				rooms: [
					{
						x1: "number",
						y1: "number",
						x2: "number",
						y2: "number",
						dark: "boolean",
						maze: "boolean",
					},
				],
				amulet: undefined,
				hasAmulet: "boolean",
				events: [],
				rng: { s0: "number", s1: "number", s2: "number", c: "number" },
				status: "string",
			},
			/* optional — a save without them still resumes, so adding them needed no bump */
			replayFormatVersion: "number",
			replayAppVersion: "string",
			replay: {
				width: "number",
				height: "number",
				seed: "number",
				actions: [{ type: "string", payload: { direction: "string" } }],
			},
		});
	});
});

describe("save file round trip", () => {
	it("parses back exactly what was written", () => {
		const state = buildDungeonGameState(40, 20, 12345);
		const result = parseSaveFileContent(
			buildSaveFileContent({ state, replay: undefined }),
		);
		expect(result).toEqual({ ok: true, value: { state, replay: undefined } });
	});

	it("keeps the weapon registered for the t key", () => {
		const state = {
			...buildDungeonGameState(40, 20, 12345),
			throwShortcutItemId: 5,
		};
		expect(
			parseSaveFileContent(buildSaveFileContent({ state, replay: undefined })),
		).toEqual({ ok: true, value: { state, replay: undefined } });
	});

	it("carries the run's replay so far", () => {
		const state = buildDungeonGameState(40, 20, 12345);
		const replay = {
			width: 40,
			height: 20,
			seed: 12345,
			actions: [{ type: "wait" }, { type: "search" }] as const,
		};
		const result = parseSaveFileContent(
			buildSaveFileContent({ state, replay }),
		);
		expect(result).toEqual({ ok: true, value: { state, replay } });
	});

	it("drops a replay written under another REPLAY_FORMAT_VERSION, but keeps the run", () => {
		const state = buildDungeonGameState(40, 20, 12345);
		const replay = { width: 40, height: 20, seed: 12345, actions: [] };
		const stale = JSON.stringify({
			...JSON.parse(buildSaveFileContent({ state, replay })),
			replayFormatVersion: REPLAY_FORMAT_VERSION - 1,
		});
		expect(parseSaveFileContent(stale)).toEqual({
			ok: true,
			value: { state, replay: undefined },
		});
	});

	it("drops a replay recorded by another release, but keeps the run", () => {
		const state = buildDungeonGameState(40, 20, 12345);
		const replay = { width: 40, height: 20, seed: 12345, actions: [] };
		const older = JSON.stringify({
			...JSON.parse(buildSaveFileContent({ state, replay })),
			replayAppVersion: "0.1.0",
		});
		expect(parseSaveFileContent(older)).toEqual({
			ok: true,
			value: { state, replay: undefined },
		});
	});

	it("drops a malformed replay, or one from another seed, but keeps the run", () => {
		const state = buildDungeonGameState(40, 20, 12345);
		const otherSeed = { width: 40, height: 20, seed: 999, actions: [] };
		expect(
			parseSaveFileContent(buildSaveFileContent({ state, replay: otherSeed })),
		).toEqual({ ok: true, value: { state, replay: undefined } });
		const malformed = JSON.stringify({
			...JSON.parse(buildSaveFileContent({ state, replay: otherSeed })),
			replay: { actions: "nope" },
		});
		expect(parseSaveFileContent(malformed)).toEqual({
			ok: true,
			value: { state, replay: undefined },
		});
	});

	it("rejects malformed json", () => {
		const result = parseSaveFileContent("{not json");
		expect(result).toEqual({ ok: false, error: { kind: "malformed-json" } });
		expect(parseSaveFileContent("42").ok).toBe(false);
	});

	it("rejects a different format version", () => {
		const state = buildDungeonGameState(40, 20, 1);
		const tampered = JSON.stringify({ formatVersion: 999, state });
		expect(parseSaveFileContent(tampered)).toEqual({
			ok: false,
			error: { kind: "unsupported-version", foundVersion: 999 },
		});
	});

	it("rejects a tampered state and names the field", () => {
		const state = buildDungeonGameState(40, 20, 1);
		const tampered = buildSaveFileContent({ state, replay: undefined }).replace(
			`"playerHp":${state.playerHp}`,
			'"playerHp":9999',
		);
		expect(parseSaveFileContent(tampered)).toEqual({
			ok: false,
			error: { kind: "invalid-state", field: "playerHp" },
		});
	});
});
