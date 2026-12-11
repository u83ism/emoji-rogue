import { describe, expect, it } from "vitest";
import { buildArenaGameState } from "../../game/initialState.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import {
	type BotKnowledge,
	buildInitialBotKnowledge,
	type SeenEnemy,
} from "../perception/knowledge.ts";
import { decideItemToUse } from "./itemUsePolicy.ts";

const arena = (): GameState => ({
	...buildArenaGameState(9, 9, 1),
	inventory: [],
});

const calm: BotKnowledge = buildInitialBotKnowledge();

const awakeBat: SeenEnemy = {
	x: 1,
	y: 1,
	kind: "bat",
	speed: "normal",
	held: false,
	cancelled: false,
	awake: true,
	stillTurns: 0,
	damageTaken: 0,
	estimatedHp: 4.5,
};

const potion: HeldItem = { itemId: 1, kind: "heal-potion" };
const scroll: HeldItem = { itemId: 2, kind: "mapping-scroll" };
const food: HeldItem = { itemId: 3, kind: "food-ration" };

describe("decideItemToUse", () => {
	it("drinks a known healing potion at half HP", () => {
		const state = {
			...arena(),
			playerHp: 5,
			inventory: [potion],
			identifiedItemKinds: ["heal-potion" as const],
		};
		expect(decideItemToUse(state, calm)).toEqual({ itemId: 1 });
	});

	it("eats once hungry", () => {
		const state = {
			...arena(),
			hungerStage: "hungry" as const,
			inventory: [food],
		};
		expect(decideItemToUse(state, calm)).toEqual({ itemId: 3 });
	});

	it("reads an unknown scroll to learn it while safe", () => {
		const state = { ...arena(), inventory: [scroll] };
		expect(decideItemToUse(state, calm)).toEqual({ itemId: 2 });
	});

	it("points an unknown scroll at an unknown potion, should it be an identify scroll", () => {
		const state = { ...arena(), inventory: [scroll, potion] };
		expect(decideItemToUse(state, calm)).toEqual({
			itemId: 2,
			targetItemId: 1,
		});
	});

	it("tries nothing unknown with an awake monster in sight", () => {
		const state = { ...arena(), inventory: [scroll, potion] };
		const watched = { ...calm, enemies: [awakeBat] };
		expect(decideItemToUse(state, watched)).toBeUndefined();
	});

	it("does not drink a lone unknown potion to learn it", () => {
		const state = { ...arena(), inventory: [potion] };
		expect(decideItemToUse(state, calm)).toBeUndefined();
	});

	it("drinks an unknown potion when two of its look are held", () => {
		const state = {
			...arena(),
			inventory: [potion, { itemId: 9, kind: "heal-potion" as const }],
		};
		expect(decideItemToUse(state, calm)).toEqual({ itemId: 1 });
	});

	it("takes off a ring that turned out not worth its food", () => {
		const ring: HeldItem = {
			itemId: 4,
			kind: "adornment-ring",
			cursed: false,
			equipped: true,
		};
		const state = {
			...arena(),
			inventory: [ring],
			identifiedItemKinds: ["adornment-ring" as const],
		};
		expect(decideItemToUse(state, calm)).toEqual({ itemId: 4 });
	});

	it("does not use a disabled kind", () => {
		const state = {
			...arena(),
			playerHp: 5,
			inventory: [potion],
			identifiedItemKinds: ["heal-potion" as const],
		};
		expect(
			decideItemToUse(state, calm, new Set(["heal-potion"])),
		).toBeUndefined();
	});
});
