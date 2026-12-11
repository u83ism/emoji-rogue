import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	deriveNextBotKnowledge,
	type SeenEnemy,
} from "../perception/knowledge.ts";
import { decideEscape } from "./escapePolicy.ts";

/** The arena with the player at (4, 4) down to 3 HP — any hobgoblin next to it is a deadly fight. */
const arena = (): GameState => ({
	...buildArenaGameState(9, 9, 1),
	playerHp: 3,
	stairs: { x: 7, y: 7 },
});

const hobgoblin: SeenEnemy = {
	x: 4,
	y: 3,
	kind: "hobgoblin",
	speed: "normal",
	held: false,
	cancelled: false,
	awake: true,
	stillTurns: 0,
	damageTaken: 0,
	estimatedHp: 4.5,
};

const knowledgeOf = (
	state: GameState,
	enemies: readonly SeenEnemy[] = [hobgoblin],
): BotKnowledge => ({
	...deriveNextBotKnowledge(state, buildInitialBotKnowledge(), undefined),
	enemies,
});

const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
const wand: HeldItem = { itemId: 2, kind: "slow-wand", charges: 3 };

describe("decideEscape", () => {
	it("fights on when the fight is not risky", () => {
		const state = { ...arena(), playerHp: 12 };
		const weak = { ...hobgoblin, kind: "bat" as const, estimatedHp: 1 };
		expect(decideEscape(state, knowledgeOf(state, [weak]))).toBeUndefined();
	});

	it("drinks a healing potion known as one", () => {
		const state = {
			...arena(),
			inventory: [potion],
			identifiedItemKinds: ["heal-potion" as const],
		};
		expect(decideEscape(state, knowledgeOf(state))?.action).toEqual({
			type: "use-item",
			payload: { itemId: 1 },
		});
	});

	it("does not count on a potion it has not identified", () => {
		const state = { ...arena(), inventory: [potion] };
		expect(decideEscape(state, knowledgeOf(state))?.action).not.toEqual({
			type: "use-item",
			payload: { itemId: 1 },
		});
	});

	it("zaps a known wand at the monster", () => {
		const state = {
			...arena(),
			inventory: [wand],
			identifiedItemKinds: ["slow-wand" as const],
		};
		expect(decideEscape(state, knowledgeOf(state))?.action).toEqual({
			type: "use-item",
			payload: { itemId: 2, direction: "north" },
		});
	});

	it("runs for the stairs it has seen, out of the monster's reach", () => {
		const state = arena();
		expect(decideEscape(state, knowledgeOf(state))?.action).toEqual({
			type: "move",
			payload: { direction: "southeast" },
		});
	});

	it("takes the stairs when standing on them", () => {
		const state = { ...arena(), stairs: { x: 4, y: 4 } };
		expect(decideEscape(state, knowledgeOf(state))?.action).toEqual({
			type: "descend",
		});
	});

	it("gambles on an unidentified wand with no other way out", () => {
		const state = { ...arena(), inventory: [wand] };
		const knowledge = { ...knowledgeOf(state), stairs: undefined };
		expect(decideEscape(state, knowledge)?.action).toEqual({
			type: "use-item",
			payload: { itemId: 2, direction: "north" },
		});
	});
});
