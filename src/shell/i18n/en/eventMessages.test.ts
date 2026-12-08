import { describe, expect, it } from "vitest";
import {
	type GameEvent,
	IDENTIFIABLE_ITEM_KINDS,
} from "../../../game/events.ts";
import { formatEvent as formatJapaneseEvent } from "../ja/eventMessages.ts";
import { formatEvent } from "./eventMessages.ts";

/** The same events ja/eventMessages.test.ts words, one or more of every kind formatEvent handles itself. */
const EVENTS: readonly GameEvent[] = [
	{ type: "player-hit", payload: { by: "zombie", damage: 3 } },
	{ type: "enemy-hit", payload: { target: "zombie", damage: 1 } },
	{ type: "enemy-defeated", payload: { target: "zombie" } },
	{ type: "player-died", payload: { by: "zombie" } },
	{ type: "player-died", payload: { by: "hunger" } },
	{ type: "player-died", payload: { by: "trap" } },
	{ type: "player-died", payload: { by: "hypothermia" } },
	{ type: "player-strength-drained", payload: { strengthLost: 1 } },
	{ type: "player-frozen", payload: { turns: 3 } },
	{ type: "player-hit", payload: { by: "bat", damage: 1 } },
	{ type: "floor-descended", payload: { floor: 2 } },
	{ type: "player-healed", payload: { by: "heal-potion", amount: 5 } },
	{ type: "player-healed", payload: { by: "heal-potion", amount: 0 } },
	{ type: "item-picked-up", payload: { kind: "weapon" } },
	{ type: "inventory-full", payload: { kind: "weapon" } },
	{ type: "item-dropped", payload: { kind: "weapon" } },
	{ type: "game-won", payload: {} },
	{ type: "floor-ascended", payload: { floor: 3 } },
	{ type: "amulet-obtained", payload: {} },
	{
		type: "weapon-equipped",
		payload: {
			weaponKind: "mace",
			hitBonus: 1,
			damageBonus: 1,
		},
	},
	{
		type: "weapon-equipped",
		payload: {
			weaponKind: "two-handed-sword",
			hitBonus: -2,
			damageBonus: 0,
		},
	},
	{
		type: "armor-equipped",
		payload: { armorKind: "ring-mail", armorClass: 6 },
	},
	{
		type: "armor-equipped",
		payload: { armorKind: "leather-armor", armorClass: 11 },
	},
	{
		type: "item-picked-up",
		payload: { kind: "weapon", variant: "spear" },
	},
	{
		type: "item-stolen",
		payload: { kind: "armor", variant: "plate-mail" },
	},
	{ type: "item-unequipped", payload: { kind: "weapon" } },
	{ type: "equip-blocked-cursed", payload: { kind: "armor" } },
	{
		type: "curse-revealed",
		payload: { kind: "regeneration-ring" },
	},
	{ type: "scroll-wasted", payload: { kind: "enchant-weapon-scroll" } },
	{ type: "items-decursed", payload: { count: 2 } },
	{ type: "player-hungry", payload: {} },
	{ type: "player-weak", payload: {} },
	{ type: "player-fainted", payload: { turns: 5 } },
	{
		type: "player-ate",
		payload: { kind: "food-ration", awful: false },
	},
	{
		type: "player-ate",
		payload: { kind: "food-ration", awful: true },
	},
	{
		type: "player-ate",
		payload: { kind: "fruit", awful: false },
	},
	{ type: "gold-collected", payload: { amount: 7 } },
	{ type: "trap-triggered", payload: { kind: "dart", damage: 2 } },
	{ type: "trap-triggered", payload: { kind: "dart", damage: 0 } },
	{ type: "trap-triggered", payload: { kind: "trapdoor", damage: 0 } },
	{ type: "trap-triggered", payload: { kind: "teleport", damage: 0 } },
	{
		type: "trap-triggered",
		payload: { kind: "sleeping-gas", damage: 0 },
	},
	{ type: "player-poisoned", payload: { strengthLost: 2 } },
	{ type: "player-poisoned", payload: { strengthLost: 0 } },
	{
		type: "player-teleported",
		payload: { x: 5, y: 3, source: "teleport-scroll" },
	},
	{
		type: "player-teleported",
		payload: { x: 5, y: 3, source: "teleport-trap" },
	},
	{ type: "item-picked-up", payload: { kind: "teleport-scroll" } },
	{ type: "floor-mapped", payload: {} },
	{ type: "item-kind-identified", payload: { kind: "poison-potion" } },
	{ type: "player-strengthened", payload: { strength: 17 } },
	{ type: "gold-stolen", payload: { amount: 10 } },
	{ type: "gold-stolen", payload: { amount: 0 } },
	{ type: "item-stolen", payload: { kind: "weapon" } },
	{ type: "ring-equipped", payload: { kind: "regeneration-ring" } },
	{ type: "ring-equipped", payload: { kind: "sustenance-ring" } },
	{ type: "weapon-enchanted", payload: { stat: "hit", bonus: 1 } },
	{ type: "weapon-enchanted", payload: { stat: "damage", bonus: 1 } },
	{ type: "armor-enchanted", payload: { bonus: 1 } },
	{ type: "armor-rusted", payload: { amount: 1 } },
	{ type: "armor-rust-blocked", payload: {} },
	{ type: "player-hit", payload: { by: "aquator", damage: 0 } },
	{
		type: "missile-hit",
		payload: { target: "zombie", variant: "arrow", damage: 4 },
	},
	{
		type: "missile-missed",
		payload: { target: "zombie", variant: "shuriken" },
	},
	{ type: "wand-struck", payload: { target: "zombie", damage: 3 } },
	{ type: "magic-missile-vanished", payload: { target: "zombie" } },
	{ type: "player-confused", payload: { turns: 10 } },
	{ type: "confusion-faded", payload: {} },
	{ type: "enemy-slowed", payload: { target: "zombie" } },
	{ type: "enemy-slowed-removed", payload: { target: "zombie" } },
	{ type: "player-levitated", payload: { turns: 15 } },
	{ type: "levitation-faded", payload: {} },
	{ type: "armor-protected", payload: {} },
	{ type: "player-blinded", payload: { turns: 20 } },
	{ type: "blindness-faded", payload: {} },
	{ type: "player-leveled-up", payload: { level: 2 } },
	{ type: "paralysis-faded", payload: {} },
	{ type: "player-detected-monsters", payload: { turns: 20 } },
	{ type: "detect-monsters-faded", payload: {} },
	{ type: "enemy-gold-drop", payload: { by: "orc", amount: 7 } },
	{ type: "enemy-teleported", payload: { target: "zombie" } },
	{ type: "ring-equipped", payload: { kind: "stealth-ring" } },
	{ type: "enemy-confused", payload: { target: "zombie" } },
	{ type: "hands-glowing", payload: {} },
	{ type: "hands-stopped-glowing", payload: {} },
	{ type: "player-hallucinated", payload: { turns: 20 } },
	{ type: "hallucination-faded", payload: {} },
	{ type: "enemy-held", payload: { target: "zombie" } },
	{
		type: "ring-equipped",
		payload: { kind: "aggravate-monster-ring" },
	},
	{ type: "player-drained", payload: { by: "vampire", maxHpLost: 2 } },
	{ type: "player-level-drained", payload: { level: 3 } },
	{ type: "trap-found", payload: { kind: "arrow" } },
	{ type: "player-stuck", payload: {} },
	{ type: "trap-mystery", payload: { variant: 7 } },
	{
		type: "stairs-refused",
		payload: { direction: "up", reason: "magically-blocked" },
	},
	{ type: "ring-hands-full", payload: {} },
	{ type: "player-gazed", payload: { turns: 6 } },
	{ type: "player-held", payload: { by: "venus-flytrap" } },
];

const JAPANESE_CHARACTER = /[\u3040-\u30ff\u4e00-\u9fff]/;

describe("formatEvent", () => {
	it("words every event kind in English, starting with a capital", () => {
		for (const event of EVENTS) {
			const line = formatEvent(event, IDENTIFIABLE_ITEM_KINDS);
			expect(line, event.type).toMatch(/^[A-Z]/);
			expect(line, event.type).not.toMatch(JAPANESE_CHARACTER);
		}
	});

	it("follows original Rogue's lines, with the damage added", () => {
		expect(
			formatEvent(
				{ type: "enemy-hit", payload: { target: "zombie", damage: 1 } },
				[],
			),
		).toBe("You hit the zombie for 1 damage");
		expect(
			formatEvent(
				{ type: "player-attack-missed", payload: { target: "bat" } },
				[],
			),
		).toBe("You miss the bat");
		expect(
			formatEvent({ type: "enemy-defeated", payload: { target: "yeti" } }, []),
		).toBe("You have defeated the bear!");
		expect(
			formatEvent({ type: "player-leveled-up", payload: { level: 3 } }, []),
		).toBe("Welcome to level 3");
	});

	it("names a monster the player cannot see as something", () => {
		expect(
			formatEvent(
				{ type: "player-hit", payload: { by: "something", damage: 2 } },
				[],
			),
		).toBe("Something hits you for 2 damage");
	});
});

describe("formatEvent's numbers", () => {
	it("are the Japanese line's, event by event", () => {
		const listNumbers = (line: string): string =>
			[...line.matchAll(/\d+/g)]
				.map((match) => match[0])
				.sort()
				.join(",");
		for (const event of EVENTS) {
			expect(
				listNumbers(formatEvent(event, IDENTIFIABLE_ITEM_KINDS)),
				event.type,
			).toBe(listNumbers(formatJapaneseEvent(event, IDENTIFIABLE_ITEM_KINDS)));
		}
	});
});
