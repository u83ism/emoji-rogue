import { describe, expect, it } from "vitest";
import { buildDungeonGameState } from "../initialState.ts";
import { buildSaveFileContent, parseSaveFileContent } from "./saveFormat.ts";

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
			...dungeon,
			traps: [{ ...dungeon.player, kind: "dart", seen: false }],
		});
		/* hiddenTiles comes out empty on floor 1 (never hidden there), so its element shape is pinned by validateGameState's tests */
		expect(describeShape(JSON.parse(written))).toEqual({
			formatVersion: "number",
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
		});
	});
});

describe("save file round trip", () => {
	it("parses back exactly what was written", () => {
		const state = buildDungeonGameState(40, 20, 12345);
		const result = parseSaveFileContent(buildSaveFileContent(state));
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.value).toEqual(state);
		}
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
		const tampered = buildSaveFileContent(state).replace(
			`"playerHp":${state.playerHp}`,
			'"playerHp":9999',
		);
		expect(parseSaveFileContent(tampered)).toEqual({
			ok: false,
			error: { kind: "invalid-state", field: "playerHp" },
		});
	});
});
