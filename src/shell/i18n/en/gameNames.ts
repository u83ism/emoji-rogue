import {
	type BoltKind,
	type DeathCause,
	type EnemyKind,
	type EnemyName,
	type EquipmentVariant,
	IDENTIFIABLE_ITEM_KINDS,
	type ItemKind,
} from "../../../game/events.ts";
import type { ItemAppearances } from "../../../game/items/appearances.ts";
import { formatUnidentifiedName } from "./appearanceNames.ts";

// The English name dictionaries — original Rogue 5.4's own names
// (extern.c's monsters[] and *_info[]), except where the game shows a
// monster by its emoji instead (the yeti as a bear, the wraith as a leech,
// the rattlesnake as a scorpion, the black unicorn as a rhinoceros) and the
// thief, which stands in for the leprechaun (docs/rogue-5.4-spec.md).

export const ENEMY_NAMES: Readonly<Record<EnemyKind, string>> = {
	zombie: "zombie",
	bat: "bat",
	thief: "thief",
	nymph: "nymph",
	aquator: "aquator",
	orc: "orc",
	dragon: "dragon",
	yeti: "bear",
	snake: "snake",
	vampire: "vampire",
	scorpion: "scorpion",
	emu: "emu",
	kestrel: "kestrel",
	hobgoblin: "hobgoblin",
	centaur: "centaur",
	quagga: "quagga",
	rhinoceros: "rhinoceros",
	jabberwock: "jabberwock",
	griffin: "griffin",
	troll: "troll",
	"ice-monster": "ice monster",
	"venus-flytrap": "venus flytrap",
	medusa: "medusa",
	phantom: "phantom",
	wraith: "leech",
	xeroc: "xeroc",
};

/** A monster as a log line names it: "the zombie", or "something" for one the player cannot see (set_mname()). */
export const formatEnemyName = (name: EnemyName): string =>
	name === "something" ? "something" : `the ${ENEMY_NAMES[name]}`;

export const ITEM_NAMES: Readonly<Record<ItemKind, string>> = {
	"heal-potion": "potion of healing",
	/* The category names — a held or picked-up one is shown by its own kind's name, see EQUIPMENT_NAMES. */
	weapon: "weapon",
	armor: "armor",
	"food-ration": "ration of food",
	fruit: "apple",
	"poison-potion": "potion of poison",
	"teleport-scroll": "scroll of teleportation",
	"mapping-scroll": "scroll of magic mapping",
	"identify-potion-scroll": "scroll of identify potion",
	"gain-strength-potion": "potion of gain strength",
	"regeneration-ring": "ring of regeneration",
	"sustenance-ring": "ring of slow digestion",
	"enchant-weapon-scroll": "scroll of enchant weapon",
	"enchant-armor-scroll": "scroll of enchant armor",
	"confusion-potion": "potion of confusion",
	"slow-wand": "wand of slow monster",
	"levitation-potion": "potion of levitation",
	"protect-armor-scroll": "scroll of protect armor",
	"blindness-potion": "potion of blindness",
	"raise-level-potion": "potion of raise level",
	"detect-monster-potion": "potion of monster detection",
	"remove-curse-scroll": "scroll of remove curse",
	"teleport-wand": "wand of teleport away",
	"stealth-ring": "ring of stealth",
	"magic-missile-wand": "wand of magic missile",
	"polymorph-wand": "wand of polymorph",
	"cancellation-wand": "wand of cancellation",
	"invisibility-wand": "wand of invisibility",
	"drain-life-wand": "wand of drain life",
	"lightning-wand": "wand of lightning",
	"cold-wand": "wand of cold",
	"fire-wand": "wand of fire",
	"light-wand": "wand of light",
	"nothing-wand": "wand of nothing",
	"teleport-to-wand": "wand of teleport to",
	"haste-monster-wand": "wand of haste monster",
	"confuse-monster-scroll": "scroll of monster confusion",
	"hallucination-potion": "potion of hallucination",
	"hold-monster-scroll": "scroll of hold monster",
	"sleep-scroll": "scroll of sleep",
	"create-monster-scroll": "scroll of create monster",
	"aggravate-monsters-scroll": "scroll of aggravate monsters",
	"scare-monster-scroll": "scroll of scare monster",
	"food-detection-scroll": "scroll of food detection",
	"identify-armor-scroll": "scroll of identify armor",
	"identify-weapon-scroll": "scroll of identify weapon",
	"identify-ring-wand-scroll": "scroll of identify ring, wand or staff",
	"identify-scroll-scroll": "scroll of identify scroll",
	"aggravate-monster-ring": "ring of aggravate monster",
	"protection-ring": "ring of protection",
	"add-strength-ring": "ring of add strength",
	"sustain-strength-ring": "ring of sustain strength",
	"adornment-ring": "ring of adornment",
	"dexterity-ring": "ring of dexterity",
	"increase-damage-ring": "ring of increase damage",
	"teleportation-ring": "ring of teleportation",
	"maintain-armor-ring": "ring of maintain armor",
	"restore-strength-potion": "potion of restore strength",
	"extra-healing-potion": "potion of extra healing",
	"haste-self-potion": "potion of haste self",
	"see-invisible-potion": "potion of see invisible",
	"magic-detection-potion": "potion of magic detection",
	"see-invisible-ring": "ring of see invisible",
	"searching-ring": "ring of searching",
};

/** What each weapon and armor kind is called (extern.c's weap_info[] / arm_info[]). */
export const EQUIPMENT_NAMES: Readonly<Record<EquipmentVariant, string>> = {
	mace: "mace",
	"long-sword": "long sword",
	"short-bow": "short bow",
	arrow: "arrow",
	dart: "dart",
	shuriken: "shuriken",
	dagger: "dagger",
	"two-handed-sword": "two handed sword",
	spear: "spear",
	"leather-armor": "leather armor",
	"ring-mail": "ring mail",
	"studded-leather-armor": "studded leather armor",
	"scale-mail": "scale mail",
	"chain-mail": "chain mail",
	"splint-mail": "splint mail",
	"banded-mail": "banded mail",
	"plate-mail": "plate mail",
};

/** The three bolts as the log names them (sticks.c's "bolt", "flame", "ice"). */
export const BOLT_NAMES: Readonly<Record<BoltKind, string>> = {
	bolt: "bolt",
	flame: "flame",
	ice: "ice",
};

/** `name` with "a" or "an" before it, as inv_name() writes one item. */
export const formatWithArticle = (name: string): string =>
	`${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;

/** Starts a sentence with a capital, as original Rogue's msg() shows "you hit the bat" — "You hit the bat". */
export const capitalize = (text: string): string =>
	text.charAt(0).toUpperCase() + text.slice(1);

/** How a death by something other than an enemy reads in the log (killname()'s causes). */
const NON_ENEMY_DEATH_MESSAGES: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "You starve to death...",
	trap: "You are killed by a trap...",
	hypothermia: "You freeze to death...",
	bolt: "You are killed by your own bouncing bolt...",
};

const isNonEnemyDeathCause = (
	by: DeathCause,
): by is Exclude<DeathCause, EnemyKind> =>
	Object.hasOwn(NON_ENEMY_DEATH_MESSAGES, by);

/** The log line for the player's death. */
export const formatDeathMessage = (by: DeathCause): string =>
	isNonEnemyDeathCause(by)
		? NON_ENEMY_DEATH_MESSAGES[by]
		: `You are killed by ${formatWithArticle(ENEMY_NAMES[by])}...`;

/**
 * The name to show for `kind`, without an article: the real name once
 * identified (or for a kind with no generic name), how it looks otherwise.
 * A weapon or armor is named by `variant` (which one it is) when given.
 */
export const formatItemDisplayName = (
	kind: ItemKind,
	identifiedItemKinds: readonly ItemKind[],
	variant?: EquipmentVariant,
	appearances?: ItemAppearances,
): string => {
	if (variant !== undefined) {
		return EQUIPMENT_NAMES[variant];
	}
	return IDENTIFIABLE_ITEM_KINDS.includes(kind) &&
		!identifiedItemKinds.includes(kind)
		? formatUnidentifiedName(kind, appearances)
		: ITEM_NAMES[kind];
};
