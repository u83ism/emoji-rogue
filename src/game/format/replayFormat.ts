import { err, ok, type Result } from "../../result.ts";
import { APP_VERSION } from "./appVersion.ts";
import { isRecord } from "./primitives.ts";
import type { Replay } from "./replay.ts";
import { validateReplay } from "./validateReplay.ts";

/** Independent of SAVE_FORMAT_VERSION — a replay and a save are different files. 2: ItemKind renames (use-item actions carry the kind). 3: ItemKind rename (shield -> armor). 4: use-item/drop-item address a held item by itemId instead of kind (milestone 81); drop-item validation added (was missing). 5: the file shape is unchanged, but milestone 111 (original Rogue's combat scale, 26 floors, a starting kit holding itemIds 1-3) makes every older replay play out differently — refused rather than replayed wrong. 6: `throw-item` action added (milestone 113); the starting kit also grew a bow and arrows, shifting itemIds. 7: shape unchanged, but wandering monsters (milestone 114) consume the rng stream every few turns, so older replays diverge. 8: shape unchanged, but milestone 115 (gold and enemies rolled room by room, among other original-Rogue rules) generates different floors from the same seed. 9: shape unchanged, but the ice monster's freeze and the quiet-turn reset on any adjacent enemy action change how runs play out. 10: shape unchanged, but strength (milestone 117) changes every hit roll. 11: shape unchanged, but the scorpion's poisoned sting consumes rng on its hits. 12: shape unchanged, but milestone 118 (items and rules not in original Rogue removed — the floor spawn table lost five kinds, a sleeping target no longer takes a guaranteed hit, the magic missile rolls its save and damage) changes how every run plays out. 13: the `descend`/`ascend`/`search` actions added and `throw-item` gained a direction (milestone 119 — the staircase, traps and throwing on original Rogue's rules, among many other changes to how a run plays out). 14: `move` takes the four diagonals too, and sight (lit and dark rooms), waking (mean monsters only), the medusa's gaze and the confused stumble follow original Rogue — older replays play out differently. 15: `use-item` takes a direction (wands are zapped one way), and the flytrap's hold, identification on use, the confuse monster scroll, monster confusion and secret doors follow original Rogue. 16: shape unchanged, but monsters now head for items and the orc for gold (original Rogue's find_dest()), drawing on the rng. 17: shape unchanged, but monsters chase as original Rogue's chase() — through doorways, seen or not, ties broken at random. 18: shape unchanged, but rings stay unknown when worn and the slow and teleport wands when zapped (original Rogue's oi_know). 19: shape unchanged, but a dragon breathes fire (original Rogue's fire_bolt(), a bounced flame striking monsters too). 20: shape unchanged, but the rest of original Rogue's potions, scrolls and wands are in the spawn table (and cancellation, invisibility and the scare monster scroll change how monsters act). 21: shape unchanged, but the player starts with the run flag on (no +4 for monsters until laid out — the developer's departure from original Rogue). 22: shape unchanged, but a room one tile thick is a corridor now (no lighting or wake rolls of its own), drawing on the rng differently. 23: shape unchanged, but cursed gear can no longer be swapped away, armor cannot go on over armor, and putting it on takes an extra turn (original Rogue's wield()/wear()). 24: shape unchanged, but a newborn xeroc draws its disguise on the rng, and bumping one only unmasks it (original Rogue's fight()). 25: shape unchanged, but a wandering monster appears in a random room other than the player's (original Rogue's wanderer()), drawing on the rng differently. 26: shape unchanged, but eating rolls whether the food tasted awful (1 experience). 27: shape unchanged, but a tenth of all food is the fruit (original Rogue's new_thing()), which rolls no taste. 28: shape unchanged, but floors are original Rogue's do_rooms()/do_passages() (rooms kept inside their 3x3 cells, 0-3 gone rooms, passages dug as conn()), so a seed makes a different dungeon. 29: shape unchanged, but the player starts on a random tile of a random room, placed after everything else, and the floor's things may be in sight of it (original Rogue's new_level()), so a seed makes a different floor. 30: shape unchanged, but the map is Rogue's whole 80x24 screen (its first and last rows always rock), so the recorded height is 24 and every tile sits a row lower. 31: shape unchanged, but drinking a detect monster potion no longer names it (original Rogue's quaff()), so a run's identified kinds differ. 32: the file shape is unchanged, but items, the amulet, traps and the staircase now go where original Rogue's find_floor() puts them (a free tile inside a random room), so the same seed builds different floors. 33: the file shape is unchanged, but rooms roll dark-then-maze as do_rooms() does, so the same seed builds different floors. 34: the file shape is unchanged, but a maze in the far-left cells starts at column 1, not the original's 0, so the same seed digs it one column over. 35: the file shape is unchanged, but the hunger stage is kept as original Rogue's hungry_state, so fainting again while already Faint no longer takes the run flag away. 36: the file carries appVersion, the release that recorded it, and plays only on that release (from 1.0.0: replays are not carried across releases). 37: a killed thief's gold falls on the floor and a dropped pack lands where fallpos() picks it (rng drawn differently), so a 1.0.0 replay would play out a different run on a build still called 1.0.0; and the `name-item` action added (the player's names for unidentified kinds, original Rogue's `c`), as are the `register-throw-shortcut`/`clear-throw-shortcut` actions (the `t` key's weapon). From 1.0.0 the number goes up at most once per release (a merge into main), like SAVE_FORMAT_VERSION — scripts/check-format-versions.ts stops a second bump. */
export const REPLAY_FORMAT_VERSION = 37;

export type ReplayFileError =
	| { readonly kind: "malformed-json" }
	| { readonly kind: "unsupported-version"; readonly foundVersion: unknown }
	| { readonly kind: "other-app-version"; readonly foundAppVersion: unknown }
	| { readonly kind: "invalid-replay"; readonly field: string };

/** The exact text written to a replay file: a versioned Replay as JSON, with the release that recorded it. */
export const buildReplayFileContent = (replay: Replay): string =>
	JSON.stringify({
		formatVersion: REPLAY_FORMAT_VERSION,
		appVersion: APP_VERSION,
		replay,
	});

/**
 * The inverse of buildReplayFileContent for untrusted input. A replay file
 * is user-editable data on disk, so every failure here is an expected
 * outcome (Result), never a throw.
 */
export const parseReplayFileContent = (
	content: string,
): Result<Replay, ReplayFileError> => {
	let parsed: unknown;
	try {
		parsed = JSON.parse(content);
	} catch {
		return err({ kind: "malformed-json" });
	}
	if (!isRecord(parsed)) {
		return err({ kind: "malformed-json" });
	}
	if (parsed.formatVersion !== REPLAY_FORMAT_VERSION) {
		return err({
			kind: "unsupported-version",
			foundVersion: parsed.formatVersion,
		});
	}
	if (parsed.appVersion !== APP_VERSION) {
		return err({
			kind: "other-app-version",
			foundAppVersion: parsed.appVersion,
		});
	}
	const validated = validateReplay(parsed.replay);
	if (!validated.ok) {
		return err({ kind: "invalid-replay", field: validated.error });
	}
	return ok(validated.value);
};
