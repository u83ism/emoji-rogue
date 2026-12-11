import type { DiscoveryFamily } from "../../../game/items/nicknames.ts";
import type { GameState } from "../../../game/state.ts";
import type { StairsOption } from "../../stairsChoice.ts";

// System notices (app/session concerns, never part of GameState), told
// apart from the log by speaking to the player directly — see the
// log/notice distinction in docs/tasks/game.md.

/** Shown when keypresses arrive as full-width characters (IME in full-width mode). */
export const FULL_WIDTH_INPUT_WARNING =
	"Your input is in full-width mode. Please switch to half-width input";

/** Shown while a held rest or search is stopped — an enemy in sight, or a hit — and the key's repeats are ignored. */
export const REST_INTERRUPTED_NOTICE =
	"You can't rest by holding the key with a monster near. Press it once per turn";

/** Shown once the shell is writing the suspend save and about to exit. */
export const GAME_SAVED_MESSAGE =
	"Game saved. Choose Continue next time to pick it up again";

/** Shown on the title once an unreadable save file was deleted. */
export const SAVE_DISCARDED_NOTICE =
	"The save file could not be read, so it was deleted (it was broken or in an unsupported format)";

/** Original Rogue's "really quit?" (`Q`), over the map. */
export const QUIT_CONFIRM_PROMPT =
	"Really quit? The game will not be saved (y to quit, any other key to go on)";

/** Shown under the map once the run has ended (dead or won); a key goes on to the tombstone or the congratulations. */
export const RUN_ENDED_PROMPT = "Press any key to go on";

/** Under the map while watching a replay: where it is, and the keys. */
export const formatReplayNotice = (
	step: number,
	total: number,
	actionsPerSecond: number,
	paused: boolean,
): string =>
	step >= total
		? `End of the replay (${total} moves). Esc to go back to the title`
		: `Replay ${step}/${total} moves ${paused ? "paused (→ for one move)" : `${actionsPerSecond} moves a second`} — Space to pause, ↑↓ for speed, Esc to stop`;

/** The run's seed (GameState.seed) — the same seed rebuilds the same dungeon. */
export const formatSeedNotice = (seed: number): string =>
	`This adventure's seed: ${seed}`;

/** Title line atop the inventory overlay while it's open. */
export const INVENTORY_TITLE = "Pack (Enter to choose, Esc to close)";

/** Title line atop the log overlay (LOG_KEY). */
export const EVENT_LOG_TITLE = "Messages (oldest first, Esc to go back)";

/** Shown inside the log overlay before anything has happened. */
export const EVENT_LOG_EMPTY_MESSAGE = "Nothing has happened yet";

/** Shown inside the inventory overlay when nothing is held. */
export const INVENTORY_EMPTY_MESSAGE = "You aren't carrying anything";

/** Shown after choosing to throw a weapon, until a direction is pressed. */
export const THROW_DIRECTION_PROMPT =
	"Which direction? (arrow keys, hjkl or the keypad; yubn or 7913 for diagonals; Esc to go back)";

/** Shown after choosing to zap a wand, until a direction is pressed. */
export const ZAP_DIRECTION_PROMPT =
	"Which direction? (arrow keys, hjkl or the keypad; yubn or 7913 for diagonals; Esc to go back)";

/** Shown over the list `t` opens when no usable weapon is registered for it. */
export const THROW_PICK_PROMPT =
	"What do you want to throw? (Enter to choose and set it on t, Esc to go back)";

/** Shown by `t` when no held weapon can be thrown. */
export const NOTHING_TO_THROW_MESSAGE =
	"You have nothing to throw (Esc to go back)";

/** Shown while picking which held item a targeted scroll (the identify scroll) applies to. */
export const ITEM_TARGET_PROMPT =
	"What do you want identified? (Enter to choose, Esc to go back)";

/** Under the verb menu shown after choosing an item. */
export const ITEM_VERB_HINT = "Enter to choose, Esc to go back";

/**
 * Shown while the player stands on the staircase, which only `>` (down) or
 * `<` (up, with the amulet) takes — original Rogue's keys; stepping on it
 * does nothing by itself. Undefined anywhere else.
 */
export const formatStairsHint = (state: GameState): string | undefined => {
	if (
		state.status !== "playing" ||
		state.player.x !== state.stairs.x ||
		state.player.y !== state.stairs.y
	) {
		return undefined;
	}
	return state.hasAmulet
		? "There's a staircase here. Shift+, (<) to go up (Shift+. (>) to go down)"
		: "There's a staircase here. Shift+. (>) to go down";
};

/** The staircase prompt (shell/stairsChoice.ts), shown in the stairs hint's place after walking onto them: its lead-in, each option, and the keys. */
export const STAIRS_CHOICE_PROMPT = "There's a staircase here.";
export const STAIRS_OPTION_LABELS: Readonly<Record<StairsOption, string>> = {
	descend: "Go down",
	ascend: "Go up",
	stay: "Stay",
};
export const STAIRS_CHOICE_HINT = "←→ to choose, Enter to take, Esc to stay";

/** Shown while a nickname is typed for the chosen item's kind (original Rogue's `c`). */
export const NAME_ITEM_PROMPT =
	"What do you want to call it? (Enter to set, Esc to go back; leave it blank to remove the name)";

/** The discoveries overlay's title line (DISCOVERIES_KEY, original Rogue's `D`). */
export const DISCOVERIES_TITLE = "Discoveries (Esc to go back)";

/** Each family's heading in the discoveries overlay. */
export const DISCOVERY_FAMILY_NAMES: Readonly<Record<DiscoveryFamily, string>> =
	{
		potion: "Potions",
		scroll: "Scrolls",
		ring: "Rings",
		wand: "Wands and staffs",
	};

/** Under a family's heading when nothing of it is known or called yet. */
export const DISCOVERIES_NONE_MESSAGE = "Nothing yet";
