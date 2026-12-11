import { err, ok, type Result } from "../../result.ts";
import type { GameState } from "../state.ts";
import { APP_VERSION } from "./appVersion.ts";
import { isRecord } from "./primitives.ts";
import type { Replay } from "./replay.ts";
import { REPLAY_FORMAT_VERSION } from "./replayFormat.ts";
import { migrateSaveState } from "./saveMigrations.ts";
import { validateGameState } from "./validateGameState.ts";
import { validateReplay } from "./validateReplay.ts";

/** Bump on any breaking change to the GameState shape. 2: floor + stairs. 3: items. 4: inventory. 5: playerAttackDamage. 6: playerDefense. 7: playerFood. 8: goldPiles + goldCollected. 9: traps. 10: identifiedPotionKinds. 11: enemies[].awake. 12: hasRingOfRegeneration. 13: stairs.direction + amulet + hasAmulet. 14: hasRingOfSustenance. 15: confusedTurnsRemaining. 16: enemies[].slowedTurnsRemaining. 17: levitationTurnsRemaining. 18: armorProtected. 19: blindTurnsRemaining. 20: playerMaxHp + playerLevel + playerExperience. 21: paralyzedTurnsRemaining. 22: detectMonstersTurnsRemaining. 23: turnsOnCurrentFloor. 24: hasAttacked + hasEaten. 25: ItemKind renames (heal-potion, teleport-scroll, mapping-scroll, identify-scroll, regeneration-ring, sustenance-ring, striking-wand, slow-wand). 26: ItemKind rename (shield -> armor). 27: inventory stacks removed — `InventoryEntry[]` ({kind,quantity}) became plain `ItemKind[]`, one slot per held item. 28: real equipment (milestone 81) — inventory entries became `HeldItem[]` (itemId + equip/curse/bonus state for weapon/armor/ring), `nextItemId` added, `playerAttackDamage`/`playerDefense`/`hasRingOfRegeneration`/`hasRingOfSustenance`/`armorProtected` removed, `playerPower` added, `ItemKind` gained `remove-curse-scroll`. 29: floor `items[]` weapon/armor/ring entries gained an optional `identity` (itemId/cursed/bonus) — fixes a dropped equipped item rerolling into a fresh one on re-pickup. 30: `enemies[].confusedTurnsRemaining` added (confuse monster scroll). 31: `hallucinatingTurnsRemaining` added (hallucination potion). 32: `winds-of-kron-warning`/`winds-of-kron-eviction` removed from the GameEvent union (Winds of Kron mechanic deleted — no precedent in Rogue 5.4, see docs/design.md's コンセプト方針). `turnsOnCurrentFloor` itself is unchanged (still ticks every turn, now only for frame.ts's hallucination decoy glyph). 33: `orc-gold-drop` generalized into `enemy-gold-drop` (payload gains `by`) — a thief now drops gold when killed too, like original Rogue's leprechaun. 34: `enemies[].maxHp` added (milestone 111 — enemy HP is rolled per individual as level d8, original Rogue's scale). 35: ItemKind rename (sword -> weapon), ahead of weapon kinds. 36: weapon/armor kinds (milestone 111) — a held/floor weapon gained `weaponKind` and split `attackBonus` into `hitBonus`/`damageBonus`, armor gained `armorKind`; `weapon-equipped`/`armor-equipped`/`weapon-enchanted` payloads changed and the item pickup/drop/steal events gained an optional `variant`. 37: `quietTurns` added (natural healing, original Rogue's doctor()); `player-regenerated` removed from the GameEvent union (healing ticks are silent now). 38: hunger on original Rogue's scale (milestone 112) — `floorsWithoutFood` added, `playerFood` can go negative while starving, `player-starved` replaced by `player-fainted`. 39: throwing (milestone 113) — a weapon gained `quantity`, four weapon kinds (short-bow, arrow, dart, shuriken) and the `missile-hit`/`missile-missed` events were added. 40: wandering monsters (milestone 114) — `wandererDelayTurns` and `wandererRollTurns` added. 41: original Rogue's small rules (milestone 115) — `deepestFloor` and `flytrapHoldDamage` added. 42: EnemyKind renames (ur-vile -> rhinoceros, icky-thing -> ice-monster), `player-frozen` event and the `hypothermia` death cause added. 43: strength (milestone 117) — `playerPower` replaced by `playerStrength`/`playerMaxStrength`, `player-strengthened` carries the new strength; `player-poisoned` carries the strength lost instead of damage, and the `poison` death cause is gone; `player-strength-drained` added. 44: EnemyKind rename (rat -> scorpion). 45: `identifiedPotionKinds` renamed `identifiedItemKinds` — wearing a ring or zapping a wand identifies its kind too, like drinking a potion. 46: `player-teleported` gained `source` (scroll or trap). 47: `enemy-regenerated` removed from the GameEvent union (griffin/troll self-heal deleted — original Rogue's ISREGEN has no enemy-side effect). 48: `sneak-attack` removed from the GameEvent union (a sleeping target now only gives +4 to hit, as in original Rogue). 49: ItemKind `paralysis` removed (no potion of paralysis in original Rogue), and with it the `player-paralyzed` event. 50: ItemKind `life` and the `player-revitalized` event removed (the potion of life came from Brogue, not original Rogue). 51: ItemKinds `striking-wand`/`sleep-wand` and the `enemy-slept` event removed (neither wand is in original Rogue), `magic-missile-vanished` added (a magic missile now rolls 1d4+1 and the target may save against it). 52: ItemKind `awareness-ring` removed (not one of original Rogue's 14 rings). 53: `hasAttacked`/`hasEaten` removed (the NetHack-style conduct titles are gone). 54: the vampire/wraith drain on original Rogue's numbers — `vampire-healed` removed, `player-drained` reshaped, `player-level-drained` added. 55: `item-stolen` always carries a kind (a nymph with nothing to take stays instead). 56: `scroll-wasted` added (scrolls work on what is worn and are used up even with nothing to work on). 57: one staircase both ways — `stairs.direction` removed, `stairs-refused` added; the dungeon has no bottom. 58: `enemies[].slowedTurnsRemaining` replaced by `speed` (original Rogue's ISHASTE/ISSLOW with its t_turn) and `held` (ISHELD); `enemy-slowed`/`enemy-held` lost `turns`,  `enemy-slowed-removed` added. 59: `playerRunFlag` added (original Rogue's ISRUN on the player — monsters get +4 to hit while it is off). 60: wands carry `charges` (held) / an `identity` with itemId and charges (floor), `wand-empty` added. 61: eight more rings (protection, add strength, sustain strength, adornment, dexterity, increase damage, teleportation, maintain armor — the valued ones carry `bonus`), two worn at once; `ring-hands-full` added, `player-teleported` gained the `teleportation-ring` source. 62: potions of restore strength, extra healing and haste self; `hasteTurnsRemaining`/`hasteMoveSpent` and the `strength-restored`/`player-hasted`/`player-exhausted`/`haste-faded` events added. 63: the see invisible potion and ring, `seeInvisibleTurnsRemaining` and the `player-sees-invisible`/`see-invisible-faded` events. 64: traps on original Rogue's rules — `traps[].seen`, `stuckTurnsRemaining`, the arrow and mysterious traps, the searching ring, the `search` action and the `trap-found`/`player-stuck`/`trap-mystery` events. 65: `enemies[].carried` (original Rogue's monster packs); the orc no longer drops gold. 66: the sleep, create monster and aggravate monsters scrolls, with the `player-fell-asleep`/`monster-created`/`monsters-aggravated` events; `throw-item` carries a direction. 67: `appearances` (each run's potion colors, scroll titles, ring stones and wand materials); scrolls are unknown until read. 68: `rooms` (each room lit or dark) for original Rogue's sight rules. 69: `enemies[].mean` (original Rogue's ISMEAN — only mean monsters wake when the player comes close). 70: `enemies[].gazeUsed` (original Rogue's ISFOUND — a medusa gazes once). 71: the confuse monster scroll on original Rogue's rules — `nextHitConfuses` (CANHUH), `enemies[].confusedTurnsRemaining` replaced by `confused` (ISHUH), `enemy-confused` lost `turns`, `hands-glowing`/`hands-stopped-glowing` added. 72: `hiddenTiles` (original Rogue's secret doors and passages) and the `secret-door-found` event. 73: `enemies[].goal` (original Rogue's t_dest — an item to pick up, the gold an orc guards); the event payloads naming a monster may say "something". 74: the haste monster wand (`enemy-hasted`/`enemy-unslowed`). 75: the teleport to wand (`enemy-pulled`). 76: the wand of nothing. 77: the wand of light (`room-lit`/`corridor-glowed`). 78: the wand of fire and its bolt events (`bolt-hit`/`bolt-missed`/`bolt-deflected`/`bolt-dodged`/`player-bolted`), the `bolt` death cause. 79: the wand of cold. 80: the wand of lightning. 81: the wand of drain life (`tingling`/`life-drained`/`enemy-drained`). 82: `enemies[].invisible` (original Rogue's ISINVIS — a phantom from birth) and the wand of invisibility. 83: `enemies[].cancelled` (original Rogue's ISCANC) and the wand of cancellation. 84: the wand of polymorph (`enemy-polymorphed`). 85: ItemKind rename (identify-scroll -> identify-potion-scroll), ahead of original Rogue's other identify scrolls. 86: the identify scroll scroll; `potion-identified` renamed `item-kind-identified`. 87: `knownItemIds` (original Rogue's ISKNOW) and the identify ring, wand or staff scroll. 88: the identify weapon scroll (`item-numbers-known`). 89: the identify armor scroll. 90: `sensedItems` (what a detection shows for a turn) and the food detection scroll (`food-detected`). 91: the magic detection potion (`magic-detected`). 92: the scare monster scroll (a floor one carries `pickedUp`), `maniacal-laughter`/`scroll-turned-to-dust`. 93: `frozen` (an ice monster's freeze, shown apart from other paralysis). 94: `armor-already-worn` (armor cannot go on over armor, original Rogue's wear()). 95: `enemies[].disguise` (a xeroc's t_disguise, drawn by rnd_thing()) and the `xeroc-revealed` event. 96: `player-ate` carries `awful` (a food ration that tastes awful is worth 1 experience, original Rogue's eat()). 97: ItemKind rename (food -> food-ration), ahead of original Rogue's fruit. 98: ItemKind `fruit` (original Rogue's slime mold, a tenth of all food), and `player-ate` carries the food's kind. 99: shape unchanged, but the map is 80x24 (Rogue's message and status lines kept as rock rows), so a 22-row level would be drawn and continued wrong. 100: item kinds named with their category (poison -> poison-potion, enchant-weapon -> enchant-weapon-scroll, ...). 101: rooms[].maze (original Rogue's maze rooms). 102: `hungerStage` (original Rogue's hungry_state, shown in place of the food number) added, `player-ate` lost `amount`. 103: `playerName` (original Rogue's whoami, for the tombstone and the ranking). 104: `seed` (the dungeon's seed, shown on the manual and when the run ends). 105: log wording brought to original Rogue's — the wand events do_zap() never words removed, and `enemy-gold-drop` (a thief's gold falls on the floor), `monster-created` replaced by `monster-creation-failed`, `enemy-held` by `monsters-held` (a count), `player-held` names no one, `player-gazed` names the gazer; `itemNicknames` added (original Rogue's oi_guess — the player's own names for unidentified kinds, the `name-item` action), and `throwShortcutItemId` (the `t` key's registered weapon — absent means none, so no conversion sets it); converted from 104 by saveMigrations.ts (the first format read across releases, 1.0.0 on). From 1.0.0 the number goes up at most once per release (a merge into main): a format not yet released is changed in place, as no player holds a save of it — scripts/check-format-versions.ts stops a second bump. */
export const SAVE_FORMAT_VERSION = 105;

export type SaveFileError =
	| { readonly kind: "malformed-json" }
	| { readonly kind: "unsupported-version"; readonly foundVersion: unknown }
	| { readonly kind: "invalid-state"; readonly field: string };

/**
 * What a save file holds: the run's state, and its replay so far, so a run
 * resumed with つづきから keeps recording from the true initial state.
 * The replay is undefined when the run had none to carry (it was resumed
 * from a save without one).
 */
export interface SavedRun {
	readonly state: GameState;
	readonly replay: Replay | undefined;
}

/**
 * The exact text written to a save file: a versioned GameState as JSON,
 * with the replay under its own REPLAY_FORMAT_VERSION and the release that
 * recorded it. appVersion is for reference only (which release wrote the
 * file), never checked: a save loads on any release whose
 * SAVE_FORMAT_VERSION reads it. The replay fields are optional, so they
 * need no SAVE_FORMAT_VERSION bump: a save without them still resumes,
 * only unrecorded.
 */
export const buildSaveFileContent = (run: SavedRun): string =>
	JSON.stringify({
		formatVersion: SAVE_FORMAT_VERSION,
		appVersion: APP_VERSION,
		state: run.state,
		...(run.replay === undefined
			? {}
			: {
					replayFormatVersion: REPLAY_FORMAT_VERSION,
					replayAppVersion: APP_VERSION,
					replay: run.replay,
				}),
	});

/**
 * The save's replay, if it can still be played: written under this
 * REPLAY_FORMAT_VERSION by this release (the rules may have changed since,
 * while the state itself still loads), well-formed, and from this run's seed. Anything
 * else drops the replay rather than the run — the player can keep playing,
 * unrecorded, as before.
 */
const findPlayableReplay = (
	saved: Readonly<Record<string, unknown>>,
	state: GameState,
): Replay | undefined => {
	if (
		saved.replayFormatVersion !== REPLAY_FORMAT_VERSION ||
		saved.replayAppVersion !== APP_VERSION
	) {
		return undefined;
	}
	const validated = validateReplay(saved.replay);
	return validated.ok && validated.value.seed === state.seed
		? validated.value
		: undefined;
};

/**
 * The inverse of buildSaveFileContent for untrusted input. A save file is
 * user-editable data on disk, so every failure here is an expected outcome
 * (Result), never a throw.
 */
export const parseSaveFileContent = (
	content: string,
): Result<SavedRun, SaveFileError> => {
	let parsed: unknown;
	try {
		parsed = JSON.parse(content);
	} catch {
		return err({ kind: "malformed-json" });
	}
	if (!isRecord(parsed)) {
		return err({ kind: "malformed-json" });
	}
	const migrated = migrateSaveState(
		parsed.state,
		parsed.formatVersion,
		SAVE_FORMAT_VERSION,
	);
	if (!migrated.ok) {
		return err({
			kind: "unsupported-version",
			foundVersion: parsed.formatVersion,
		});
	}
	const validated = validateGameState(migrated.value);
	if (!validated.ok) {
		return err({ kind: "invalid-state", field: validated.error });
	}
	return ok({
		state: validated.value,
		replay: findPlayableReplay(parsed, validated.value),
	});
};
