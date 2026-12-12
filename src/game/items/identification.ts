import {
	type ItemKind,
	isRingKind,
	isWandKind,
	POTION_KIND_VALUES,
	type PotionKind,
	SCROLL_KIND_VALUES,
	type ScrollKind,
	type WandKind,
} from "../events.ts";
import type { GameState } from "../state.ts";
import { canSeeEnemy, findPlayerRoom } from "../vision.ts";

/** Whether drinking or reading one shows what it was, judged from the state before and after. */
type Reveal = (before: GameState, after: GameState) => boolean;

const always: Reveal = () => true;
const never: Reveal = () => false;

const countHeld = (state: GameState): number =>
	state.enemies.filter((enemy) => enemy.held).length;

/**
 * Which potions and scrolls name themselves when used, as original Rogue's
 * quaff() and read_scroll() set oi_know: most always do; a few only when
 * their effect showed (magic or food to detect, something held, a different
 * room reached, confusion felt while not hallucinating); the rest never —
 * their effect cannot be seen, and they stay known only by their look.
 */
const ITEM_REVEALS: Readonly<Record<PotionKind | ScrollKind, Reveal>> = {
	"heal-potion": always,
	"poison-potion": always,
	"gain-strength-potion": always,
	"confusion-potion": (before) => before.hallucinatingTurnsRemaining === 0,
	"levitation-potion": always,
	"blindness-potion": always,
	"raise-level-potion": always,
	/* quaff()'s P_MFIND never sets oi_know: the monsters show, the potion stays unnamed */
	"detect-monster-potion": never,
	"hallucination-potion": always,
	"restore-strength-potion": never,
	"extra-healing-potion": always,
	"haste-self-potion": always,
	"see-invisible-potion": never,
	"magic-detection-potion": (_before, after) => after.sensedItems.length > 0,
	"teleport-scroll": (before, after) =>
		findPlayerRoom(before) !== findPlayerRoom(after),
	"mapping-scroll": always,
	"identify-potion-scroll": always,
	"enchant-weapon-scroll": never,
	"enchant-armor-scroll": never,
	"protect-armor-scroll": never,
	"remove-curse-scroll": never,
	"confuse-monster-scroll": never,
	"hold-monster-scroll": (before, after) =>
		countHeld(after) > countHeld(before),
	"sleep-scroll": always,
	"create-monster-scroll": never,
	"aggravate-monsters-scroll": never,
	"scare-monster-scroll": never,
	"food-detection-scroll": (_before, after) => after.sensedItems.length > 0,
	"identify-armor-scroll": always,
	"identify-weapon-scroll": always,
	"identify-ring-wand-scroll": always,
	"identify-scroll-scroll": always,
};

/**
 * Zapping names a wand only when what it does shows, as original Rogue's
 * do_zap() sets oi_know: the magic missile's bolt does; slowing or
 * teleporting a monster does not.
 */
const WAND_REVEALS: Readonly<Record<WandKind, Reveal>> = {
	"slow-wand": never,
	"teleport-wand": never,
	"magic-missile-wand": always,
	/* do_zap(): oi_know |= see_monst() — named when the monster made anew is seen */
	"polymorph-wand": (before, after) =>
		after.enemies.some(
			(enemy, index) =>
				enemy !== before.enemies[index] && canSeeEnemy(after, enemy),
		),
	"cancellation-wand": never,
	"invisibility-wand": never,
	"drain-life-wand": never,
	"lightning-wand": always,
	"cold-wand": always,
	"fire-wand": always,
	"light-wand": always,
	"nothing-wand": never,
	"teleport-to-wand": never,
	"haste-monster-wand": never,
};

const isPotionOrScrollKind = (
	kind: ItemKind,
): kind is PotionKind | ScrollKind =>
	POTION_KIND_VALUES.some((potion) => potion === kind) ||
	SCROLL_KIND_VALUES.some((scroll) => scroll === kind);

/**
 * Whether using a `kind` (the state `before` and `after` the use) names
 * it for the rest of the run. A ring never does — original Rogue's
 * ring_on() leaves it unknown; kinds without a hidden name always do.
 */
export const isKindRevealedByUse = (
	kind: ItemKind,
	before: GameState,
	after: GameState,
): boolean => {
	if (isPotionOrScrollKind(kind)) {
		return ITEM_REVEALS[kind](before, after);
	}
	if (isWandKind(kind)) {
		return WAND_REVEALS[kind](before, after);
	}
	return !isRingKind(kind);
};
