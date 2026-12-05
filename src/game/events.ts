/* file-size-exception: kindカタログとGameEventのunion定義 — 判別可能unionは1箇所で読める価値を優先(2026-07-18裁可) */
// The kind catalogs are value arrays first, types second (derived via
// `(typeof X)[number]`): a single source of truth that both the compiler and
// the save validator (validateGameState.ts's membership checks) read, so
// adding a kind is one entry — never a union member plus a hand-kept
// validator list drifting apart.

import type { GameState } from "./state.ts";

export const ENEMY_KIND_VALUES = [
	"zombie",
	"bat",
	"thief",
	"nymph",
	"aquator",
	"orc",
	"dragon",
	"yeti",
	"snake",
	"vampire",
	"scorpion",
	"emu",
	"kestrel",
	"hobgoblin",
	"centaur",
	"quagga",
	"rhinoceros",
	"jabberwock",
	"griffin",
	"troll",
	"ice-monster",
	"venus-flytrap",
	"medusa",
	"phantom",
	"wraith",
	"xeroc",
] as const;

/** Events carry it so the shell can name the attacker. */
export type EnemyKind = (typeof ENEMY_KIND_VALUES)[number];

/**
 * How a log line names a monster — its kind, or "something" when the player
 * cannot see it (original Rogue's set_mname(); vision.ts's toEnemyName).
 */
export type EnemyName = EnemyKind | "something";

export const ITEM_KIND_VALUES = [
	"heal-potion",
	"weapon",
	"armor",
	"food-ration",
	"fruit",
	"poison-potion",
	"teleport-scroll",
	"mapping-scroll",
	"identify-potion-scroll",
	"gain-strength-potion",
	"regeneration-ring",
	"sustenance-ring",
	"enchant-weapon-scroll",
	"enchant-armor-scroll",
	"confusion-potion",
	"slow-wand",
	"levitation-potion",
	"protect-armor-scroll",
	"blindness-potion",
	"raise-level-potion",
	"detect-monster-potion",
	"remove-curse-scroll",
	"teleport-wand",
	"stealth-ring",
	"magic-missile-wand",
	"confuse-monster-scroll",
	"hallucination-potion",
	"hold-monster-scroll",
	"aggravate-monster-ring",
	"protection-ring",
	"add-strength-ring",
	"sustain-strength-ring",
	"adornment-ring",
	"dexterity-ring",
	"increase-damage-ring",
	"teleportation-ring",
	"maintain-armor-ring",
	"restore-strength-potion",
	"extra-healing-potion",
	"haste-self-potion",
	"see-invisible-potion",
	"see-invisible-ring",
	"searching-ring",
	"sleep-scroll",
	"create-monster-scroll",
	"aggravate-monsters-scroll",
	"haste-monster-wand",
	"teleport-to-wand",
	"nothing-wand",
	"light-wand",
	"fire-wand",
	"cold-wand",
	"lightning-wand",
	"drain-life-wand",
	"invisibility-wand",
	"cancellation-wand",
	"polymorph-wand",
	"identify-scroll-scroll",
	"identify-ring-wand-scroll",
	"identify-weapon-scroll",
	"identify-armor-scroll",
	"food-detection-scroll",
	"magic-detection-potion",
	"scare-monster-scroll",
] as const;

export type ItemKind = (typeof ITEM_KIND_VALUES)[number];

/** The rings — any two can be worn at once, one per hand (see items/rings/rings.ts). */
export const RING_KIND_VALUES = [
	"regeneration-ring",
	"sustenance-ring",
	"stealth-ring",
	"aggravate-monster-ring",
	"protection-ring",
	"add-strength-ring",
	"sustain-strength-ring",
	"adornment-ring",
	"dexterity-ring",
	"increase-damage-ring",
	"teleportation-ring",
	"maintain-armor-ring",
	"see-invisible-ring",
	"searching-ring",
] as const satisfies readonly ItemKind[];

export type RingKind = (typeof RING_KIND_VALUES)[number];

const RING_KIND_LIST: readonly ItemKind[] = RING_KIND_VALUES;

/** The two foods — original Rogue's FOOD with o_which 0 (a ration) and 1 (the fruit). */
export const FOOD_KINDS = [
	"food-ration",
	"fruit",
] as const satisfies readonly ItemKind[];

export type FoodKind = (typeof FOOD_KINDS)[number];

const FOOD_KIND_LIST: readonly ItemKind[] = FOOD_KINDS;

/** Type guard: narrows an ItemKind to FoodKind. */
export const isFoodKind = (kind: ItemKind): kind is FoodKind =>
	FOOD_KIND_LIST.includes(kind);

/** Type guard: narrows an ItemKind to RingKind. */
export const isRingKind = (kind: ItemKind): kind is RingKind =>
	RING_KIND_LIST.includes(kind);

/** The rings that carry a value (original Rogue's o_arm on R_PROTECT/R_ADDSTR/R_ADDHIT/R_ADDDAM): +1 or +2, or -1 and cursed. */
export const VALUED_RING_KINDS = [
	"protection-ring",
	"add-strength-ring",
	"dexterity-ring",
	"increase-damage-ring",
] as const satisfies readonly RingKind[];

export type ValuedRingKind = (typeof VALUED_RING_KINDS)[number];

const VALUED_RING_KIND_LIST: readonly ItemKind[] = VALUED_RING_KINDS;

/** Type guard: narrows an ItemKind to ValuedRingKind. */
export const isValuedRingKind = (kind: ItemKind): kind is ValuedRingKind =>
	VALUED_RING_KIND_LIST.includes(kind);

const EQUIPMENT_ITEM_KIND_VALUES = [
	"weapon",
	"armor",
	...RING_KIND_VALUES,
] as const satisfies readonly ItemKind[];

/** The equippable subset of ItemKind — held as a HeldItem with equip/curse state (see GameState.inventory). */
export type EquipmentItemKind = (typeof EQUIPMENT_ITEM_KIND_VALUES)[number];

export const EQUIPMENT_ITEM_KINDS: readonly ItemKind[] =
	EQUIPMENT_ITEM_KIND_VALUES;

/** Type guard form of EQUIPMENT_ITEM_KINDS — narrows an ItemKind to EquipmentItemKind. */
export const isEquipmentItemKind = (
	kind: ItemKind,
): kind is EquipmentItemKind => EQUIPMENT_ITEM_KINDS.includes(kind);

export const WAND_KIND_VALUES = [
	"polymorph-wand",
	"cancellation-wand",
	"invisibility-wand",
	"drain-life-wand",
	"lightning-wand",
	"cold-wand",
	"fire-wand",
	"light-wand",
	"nothing-wand",
	"teleport-to-wand",
	"haste-monster-wand",
	"slow-wand",
	"teleport-wand",
	"magic-missile-wand",
] as const satisfies readonly ItemKind[];

/** The wands — held with a count of charges left (original Rogue's o_charges), used up by zapping, never by the item itself. */
export type WandKind = (typeof WAND_KIND_VALUES)[number];

const WAND_KINDS: readonly ItemKind[] = WAND_KIND_VALUES;

/** Type guard: narrows an ItemKind to WandKind. */
export const isWandKind = (kind: ItemKind): kind is WandKind =>
	WAND_KINDS.includes(kind);

/**
 * Whether a `kind` carries per-item state rolled at floor generation (an
 * itemId and an identity on the floor Item): equipment, and wands with
 * their charges. Every other kind is a plain consumable.
 */
export const hasItemIdentity = (
	kind: ItemKind,
): kind is EquipmentItemKind | WandKind =>
	isEquipmentItemKind(kind) || isWandKind(kind);

/** The nine weapons of original Rogue 5.4, in its own table order — which one a held/floor "weapon" item is. Stats live in items/equipment/equipmentKinds.ts. */
export const WEAPON_KIND_VALUES = [
	"mace",
	"long-sword",
	"short-bow",
	"arrow",
	"dagger",
	"two-handed-sword",
	"dart",
	"shuriken",
	"spear",
] as const;

export type WeaponKind = (typeof WEAPON_KIND_VALUES)[number];

/** The eight armors of original Rogue 5.4 — which one a held/floor "armor" item is. Stats live in items/equipment/equipmentKinds.ts. */
export const ARMOR_KIND_VALUES = [
	"leather-armor",
	"ring-mail",
	"studded-leather-armor",
	"scale-mail",
	"chain-mail",
	"splint-mail",
	"banded-mail",
	"plate-mail",
] as const;

export type ArmorKind = (typeof ARMOR_KIND_VALUES)[number];

/** Which weapon or armor an event's "weapon"/"armor" item is — absent for every other ItemKind. */
export type EquipmentVariant = WeaponKind | ArmorKind;

/** How an event names one item: see items/equipment/equipmentKinds.ts's toItemEventPayload. */
interface ItemEventPayload {
	readonly kind: ItemKind;
	readonly variant?: EquipmentVariant;
}

export const POTION_KIND_VALUES = [
	"heal-potion",
	"poison-potion",
	"gain-strength-potion",
	"confusion-potion",
	"levitation-potion",
	"blindness-potion",
	"raise-level-potion",
	"detect-monster-potion",
	"hallucination-potion",
	"restore-strength-potion",
	"extra-healing-potion",
	"haste-self-potion",
	"see-invisible-potion",
	"magic-detection-potion",
] as const satisfies readonly ItemKind[];

/** The potion subset of ItemKind — lets items/potions/potions.ts switch exhaustively. */
export type PotionKind = (typeof POTION_KIND_VALUES)[number];

/**
 * Kinds with a potion effect — visually identical (same glyph, same generic
 * name) until identified. See GameState.identifiedItemKinds. Typed as the
 * wider ItemKind[] so `POTION_KINDS.includes(anyItemKind)` stays a plain
 * membership test at call sites.
 */
export const POTION_KINDS: readonly ItemKind[] = [...POTION_KIND_VALUES];

/**
 * Kinds whose real name stays hidden behind their run's appearance (a
 * potion's color, a scroll's title, a ring's stone, a wand's material —
 * see appearances.ts) until identified — see GameState.identifiedItemKinds.
 * Food, weapons and armor are always known by name.
 */
/** The scrolls — in original Rogue unknown by name until read, each titled with nonsense words (appearances.ts). */
export const SCROLL_KIND_VALUES = [
	"teleport-scroll",
	"mapping-scroll",
	"identify-potion-scroll",
	"enchant-weapon-scroll",
	"enchant-armor-scroll",
	"protect-armor-scroll",
	"remove-curse-scroll",
	"confuse-monster-scroll",
	"hold-monster-scroll",
	"sleep-scroll",
	"create-monster-scroll",
	"aggravate-monsters-scroll",
	"identify-scroll-scroll",
	"identify-ring-wand-scroll",
	"identify-weapon-scroll",
	"identify-armor-scroll",
	"food-detection-scroll",
	"scare-monster-scroll",
] as const satisfies readonly ItemKind[];

export type ScrollKind = (typeof SCROLL_KIND_VALUES)[number];

export const IDENTIFIABLE_ITEM_KINDS: readonly ItemKind[] = [
	...POTION_KIND_VALUES,
	...RING_KIND_VALUES,
	...WAND_KIND_VALUES,
	...SCROLL_KIND_VALUES,
];

/** Original Rogue's eight traps (T_DOOR … T_MYST), in its own order — floor/traps.ts draws among them evenly. */
export const TRAP_KIND_VALUES = [
	"trapdoor",
	"arrow",
	"sleeping-gas",
	"bear",
	"teleport",
	"dart",
	"rust",
	"mysterious",
] as const;

/** Hidden until stepped on or searched out, then shown for good — see traps/trapTrigger.ts and search.ts. */
export type TrapKind = (typeof TRAP_KIND_VALUES)[number];

/** What killed the player — an enemy kind, starvation, a trap, or being frozen too long (an ice monster's freeze piled up). */
export type DeathCause = EnemyKind | "hunger" | "trap" | "hypothermia" | "bolt";

/** The three bolts a wand fires (original Rogue's fire_bolt() names): lightning, fire, cold. */
export type BoltKind = "bolt" | "flame" | "ice";

/**
 * What happened inside the game world during a turn (diegetic events only —
 * app/session concerns like "saved" or input warnings are shell notices,
 * never events), as plain data. No human-readable strings live here —
 * turning events into prose is the shell's job, concentrated in one module
 * (src/shell/i18n/ja/eventMessages.ts) so a future locale swap touches a single file.
 * See the i18n discipline in docs/tasks/game.md.
 */
/** What relocated the player in a player-teleported event. */
export type TeleportSource =
	| "teleport-scroll"
	| "teleport-trap"
	| "teleportation-ring";

export type GameEvent =
	| {
			/** One adjacent enemy's whole attack turn that landed at least once — damage is the sum over its dice (enemyAttack.ts). */
			readonly type: "player-hit";
			readonly payload: { readonly by: EnemyName; readonly damage: number };
	  }
	| {
			readonly type: "enemy-hit";
			readonly payload: { readonly target: EnemyName; readonly damage: number };
	  }
	| {
			readonly type: "enemy-defeated";
			readonly payload: { readonly target: EnemyName };
	  }
	| {
			readonly type: "player-died";
			readonly payload: { readonly by: DeathCause };
	  }
	| {
			readonly type: "floor-descended";
			readonly payload: { readonly floor: number };
	  }
	| {
			/** Climbing back toward the surface — see deriveAscentState. */
			readonly type: "floor-ascended";
			readonly payload: { readonly floor: number };
	  }
	| {
			/** amount is the actual hp gained — 0 when drunk at full health. */
			readonly type: "player-healed";
			readonly payload: { readonly by: ItemKind; readonly amount: number };
	  }
	| {
			readonly type: "item-picked-up";
			readonly payload: ItemEventPayload;
	  }
	| {
			/** Stepping onto a new kind while at INVENTORY_CAPACITY — the item stays on the floor. */
			readonly type: "inventory-full";
			readonly payload: ItemEventPayload;
	  }
	| {
			/** The "drop" verb — one unit of `kind` leaves the inventory and lands under the player. */
			readonly type: "item-dropped";
			readonly payload: ItemEventPayload;
	  }
	| {
			/** `>`/`<` that could not be taken — see floor/transitions.ts's findStairsRefusal. No turn passes. */
			readonly type: "stairs-refused";
			readonly payload: {
				readonly direction: "down" | "up";
				readonly reason: "no-stairs" | "levitating" | "magically-blocked";
			};
	  }
	| {
			/** Winning always means the same thing now: surfacing with the amulet. */
			readonly type: "game-won";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Auto-pickup on a floor from AMULET_FLOOR down, same shape as floor-mapped — see deriveAmuletPickupState. */
			readonly type: "amulet-obtained";
			readonly payload: Record<string, never>;
	  }
	| {
			/** The weapon's own to-hit and damage bonuses, revealed the moment it is wielded. */
			readonly type: "weapon-equipped";
			readonly payload: {
				readonly weaponKind: WeaponKind;
				readonly hitBonus: number;
				readonly damageBonus: number;
			};
	  }
	| {
			/** armorClass is what the player's armor class becomes — the kind's own class adjusted by this armor's enchantment, curse and rust. */
			readonly type: "armor-equipped";
			readonly payload: {
				readonly armorKind: ArmorKind;
				readonly armorClass: number;
			};
	  }
	| {
			/** Fired once, the turn playerFood crosses the warning threshold going down. */
			readonly type: "player-hungry";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Fainting from an empty stomach — `turns` of paralysis. See turnEnd/hunger.ts. */
			readonly type: "player-fainted";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** Fired once, the turn playerFood crosses PLAYER_WEAK_THRESHOLD going down — a warning only, as in original Rogue. See turnEnd/hunger.ts. */
			readonly type: "player-weak";
			readonly payload: Record<string, never>;
	  }
	| {
			/** awful: it tasted awful, and the player gained 1 experience for it (original Rogue's eat(), which never says how much food it was). */
			readonly type: "player-ate";
			readonly payload: {
				readonly kind: FoodKind;
				readonly awful: boolean;
			};
	  }
	| {
			readonly type: "gold-collected";
			readonly payload: { readonly amount: number };
	  }
	| {
			readonly type: "trap-triggered";
			readonly payload: { readonly kind: TrapKind; readonly damage: number };
	  }
	| {
			/** A poison potion drunk — strengthLost is what it actually took (0 once strength is at its floor). */
			readonly type: "player-poisoned";
			readonly payload: { readonly strengthLost: number };
	  }
	| {
			/** source tells the log which wording to use — the relocation itself is identical (teleport.ts). */
			readonly type: "player-teleported";
			readonly payload: {
				readonly x: number;
				readonly y: number;
				readonly source: TeleportSource;
			};
	  }
	| {
			readonly type: "floor-mapped";
			readonly payload: Record<string, never>;
	  }
	| {
			readonly type: "item-kind-identified";
			readonly payload: { readonly kind: ItemKind };
	  }
	| {
			/** A scare monster scroll read: only distant laughter. */
			readonly type: "maniacal-laughter";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A scare monster scroll picked up a second time crumbles away. */
			readonly type: "scroll-turned-to-dust";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A magic detection potion: how many magic things it showed (none — only a strange feeling). */
			readonly type: "magic-detected";
			readonly payload: { readonly count: number };
	  }
	| {
			/** A food detection scroll: how many rations it showed (none — only a tingle). */
			readonly type: "food-detected";
			readonly payload: { readonly count: number };
	  }
	| {
			/** An identify scroll told a weapon's or armor's own numbers (ISKNOW). */
			readonly type: "item-numbers-known";
			readonly payload: { readonly itemId: number };
	  }
	| {
			/** A restore strength potion — `strength` is playerStrength after it. See items/potions/potions.ts. */
			readonly type: "strength-restored";
			readonly payload: { readonly strength: number };
	  }
	| {
			/** A haste self potion starting `turns` of two moves a turn — see items/potions/potions.ts. */
			readonly type: "player-hasted";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** A haste self potion drunk while already hasted: fainting for `turns` (original Rogue's add_haste()). */
			readonly type: "player-exhausted";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** A sleep scroll: the player falls asleep for `turns` (original Rogue's S_SLEEP). */
			readonly type: "player-fell-asleep";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** A create monster scroll bringing a monster next to the player — or, with no room, only "a faint cry" (`target` undefined). */
			readonly type: "monster-created";
			readonly payload: { readonly target: EnemyKind | undefined };
	  }
	| {
			/** An aggravate monsters scroll waking every monster on the floor. */
			readonly type: "monsters-aggravated";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A thrown weapon that met no monster, falling near where it stopped — see throw.ts. */
			readonly type: "missile-landed";
			readonly payload: { readonly variant: EquipmentVariant };
	  }
	| {
			/** Searching (the `s` key, or a worn searching ring) turned up a hidden trap next to the player — see search.ts. */
			readonly type: "trap-found";
			readonly payload: { readonly kind: TrapKind };
	  }
	| {
			/** A move tried while held by a bear trap (original Rogue's no_move): it fails and the turn passes. */
			readonly type: "player-stuck";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A mysterious trap's harmless sensation — `variant` picks which of original Rogue's eleven messages. */
			readonly type: "trap-mystery";
			readonly payload: { readonly variant: number };
	  }
	| {
			/** A see invisible potion — invisible monsters show for `turns` (turnEnd/statusCountdowns.ts). */
			readonly type: "player-sees-invisible";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** Fired the turn seeInvisibleTurnsRemaining reaches 0. */
			readonly type: "see-invisible-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Fired the turn hasteTurnsRemaining reaches 0 — see turnEnd/statusCountdowns.ts. */
			readonly type: "haste-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Putting on armor while already wearing some — refused without spending the turn; it has to come off first (original Rogue's wear()). */
			readonly type: "armor-already-worn";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Putting on a ring with one already on each hand — refused (original Rogue's ring_on()). */
			readonly type: "ring-hands-full";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A wand zapped with no charges left — nothing happens, the turn passes (original Rogue's do_zap()). */
			readonly type: "wand-empty";
			readonly payload: { readonly kind: ItemKind };
	  }
	| {
			/** A scroll read with nothing to work on (no weapon/armor worn, nothing cursed, no potion picked) — still used up. See items/equipment/equipmentScrolls.ts's deriveScrollWastedState. */
			readonly type: "scroll-wasted";
			readonly payload: { readonly kind: ItemKind };
	  }
	| {
			/** A gain strength potion drunk — `strength` is the new playerStrength. */
			readonly type: "player-strengthened";
			readonly payload: { readonly strength: number };
	  }
	| {
			/** amount is the actual gold stolen (capped at what the player carried) — 0 when the thief struck with nothing to take. */
			readonly type: "gold-stolen";
			readonly payload: { readonly amount: number };
	  }
	| {
			readonly type: "ring-equipped";
			readonly payload: { readonly kind: ItemKind };
	  }
	| {
			/** A nymph's landed hit taking one unequipped magic item — see enemies/abilities/enemyFlee.ts. */
			readonly type: "item-stolen";
			readonly payload: {
				readonly kind: ItemKind;
				readonly variant?: EquipmentVariant;
			};
	  }
	| {
			/** Which of the weapon's two bonuses the scroll raised (a coin flip, as in original Rogue) and by how much. Also lifts the weapon's curse. */
			readonly type: "weapon-enchanted";
			readonly payload: {
				readonly stat: "hit" | "damage";
				readonly bonus: number;
			};
	  }
	| {
			/** Always a positive bonus. Also lifts the armor's curse. */
			readonly type: "armor-enchanted";
			readonly payload: { readonly bonus: number };
	  }
	| {
			/** Fired alongside player-hit when an aquator's rust roll succeeds. */
			readonly type: "armor-rusted";
			readonly payload: { readonly amount: number };
	  }
	| {
			/** A rust attempt the worn armor's protection (the protect-armor scroll) blocked — armorRust.ts's deriveArmorRust. */
			readonly type: "armor-rust-blocked";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A thrown weapon that connected — see items/throw.ts. The missile itself is used up. */
			readonly type: "missile-hit";
			readonly payload: {
				readonly target: EnemyName;
				readonly variant: WeaponKind;
				readonly damage: number;
			};
	  }
	| {
			/** A thrown weapon that missed — it lands near the target (or is lost if there is nowhere for it to fall). */
			readonly type: "missile-missed";
			readonly payload: {
				readonly target: EnemyName;
				readonly variant: WeaponKind;
			};
	  }
	| {
			/** A magic missile that landed — same shape as enemy-hit, kept separate for its own flavor text. See items/wands/wands.ts's deriveMagicMissileWandStrikeState. */
			readonly type: "wand-struck";
			readonly payload: { readonly target: EnemyName; readonly damage: number };
	  }
	| {
			/** A magic missile the target saved against — it vanishes, no damage. See items/wands/wands.ts's deriveMagicMissileWandStrikeState. */
			readonly type: "magic-missile-vanished";
			readonly payload: { readonly target: EnemyName };
	  }
	| {
			/** Drinking a confusion potion — see deriveStatusCountdownTicksState and deriveMoveOutcome. */
			readonly type: "player-confused";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** Fired the turn confusedTurnsRemaining reaches 0 — see deriveStatusCountdownTicksState. */
			readonly type: "confusion-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A wand of slow monster slowing its target for good (it acts every other move) — see items/wands/wands.ts. */
			readonly type: "enemy-slowed";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** A wand of slow monster that only took away its hasted target's haste — see items/wands/wands.ts. */
			readonly type: "enemy-slowed-removed";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** A wand's bolt struck a monster — the player's hit (items/wands/boltWands.ts). */
			readonly type: "bolt-hit";
			readonly payload: {
				readonly kind: BoltKind;
				readonly target: EnemyName;
				readonly damage: number;
			};
	  }
	| {
			/** A wand's bolt whizzed past a monster that saved against magic. */
			readonly type: "bolt-missed";
			readonly payload: { readonly kind: BoltKind; readonly target: EnemyName };
	  }
	| {
			/** A flame bolt turned aside by a dragon. */
			readonly type: "bolt-deflected";
			readonly payload: Record<string, never>;
	  }
	| {
			/** The player's own bolt, bounced back, dodged with a save against magic. */
			readonly type: "bolt-dodged";
			readonly payload: { readonly kind: BoltKind };
	  }
	| {
			/** The player's own bolt, bounced back, struck them for 6d6. */
			readonly type: "player-bolted";
			readonly payload: { readonly kind: BoltKind; readonly damage: number };
	  }
	| {
			/** A wand of drain life with no monster in reach. */
			readonly type: "tingling";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A wand of drain life took half the player's HP to share among the monsters in reach. */
			readonly type: "life-drained";
			readonly payload: { readonly lost: number };
	  }
	| {
			/** A monster a wand of drain life killed — the player's kill. */
			readonly type: "enemy-drained";
			readonly payload: { readonly target: EnemyName; readonly damage: number };
	  }
	| {
			/** A wand of light lit the player's room for good. */
			readonly type: "room-lit";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A wand of light zapped in a corridor: it only glows and fades. */
			readonly type: "corridor-glowed";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A wand of polymorph turned a monster, in sight, into another kind. */
			readonly type: "enemy-polymorphed";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** A teleport to wand's bolt brought a monster next to the player. */
			readonly type: "enemy-pulled";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** A haste monster wand's bolt hasted a monster (two moves a turn). */
			readonly type: "enemy-hasted";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** A haste monster wand's bolt took a monster's slow away. */
			readonly type: "enemy-unslowed";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** Drinking a levitation potion — see deriveStatusCountdownTicksState. */
			readonly type: "player-levitated";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** Fired the turn levitationTurnsRemaining reaches 0 — see deriveStatusCountdownTicksState. */
			readonly type: "levitation-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Sets armorProtected — see deriveEnemyTurnState' aquator rust check. */
			readonly type: "armor-protected";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Drinking a blindness potion — see deriveStatusCountdownTicksState and resolveViewRadius. */
			readonly type: "player-blinded";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** Fired the turn blindTurnsRemaining reaches 0 — see deriveStatusCountdownTicksState. */
			readonly type: "blindness-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Fired each level gained — see deriveExperienceGainState. */
			readonly type: "player-leveled-up";
			readonly payload: { readonly level: number };
	  }
	| {
			/** Fired the turn paralyzedTurnsRemaining reaches 0 — see deriveStatusCountdownTicksState. */
			readonly type: "paralysis-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Drinking a detect monster potion — see deriveStatusCountdownTicksState. */
			readonly type: "player-detected-monsters";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** Fired the turn detectMonstersTurnsRemaining reaches 0 — see deriveStatusCountdownTicksState. */
			readonly type: "detect-monsters-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Taking off a weapon/armor/ring — the mirror of weapon-equipped/armor-equipped/ring-equipped. */
			readonly type: "item-unequipped";
			readonly payload: { readonly kind: ItemKind };
	  }
	| {
			/** Trying to unequip a cursed weapon/armor/ring — no-op, see items/equipment/equipment.ts and items/rings/rings.ts. */
			readonly type: "equip-blocked-cursed";
			readonly payload: { readonly kind: ItemKind };
	  }
	| {
			/** A curse revealed the moment an item is equipped — rolled at pickup, only shown now. See items/inventory/pickups.ts. */
			readonly type: "curse-revealed";
			readonly payload: { readonly kind: ItemKind };
	  }
	| {
			/** A remove-curse scroll freeing every currently-equipped cursed item at once. */
			readonly type: "items-decursed";
			readonly payload: { readonly count: number };
	  }
	| {
			/** An orc or thief defeated by any means (melee or wand) drops gold on the spot — see combat.ts's deriveEnemyHitState. */
			readonly type: "enemy-gold-drop";
			readonly payload: { readonly by: EnemyKind; readonly amount: number };
	  }
	| {
			/** A teleport wand forcibly relocating its target — see teleport.ts's deriveEnemyTeleportState. */
			readonly type: "enemy-teleported";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** A monster hit while the player's hands glowed is confused (Enemy.confused) — see combat/combat.ts's deriveEnemyHitState. */
			readonly type: "enemy-confused";
			readonly payload: { readonly target: EnemyName };
	  }
	| {
			/** Reading a confuse monster scroll: the player's hands glow until they next hit something (GameState.nextHitConfuses). */
			readonly type: "hands-glowing";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A search turned up a secret door (original Rogue's "a secret door") — see search.ts. A secret passage turns up silently. */
			readonly type: "secret-door-found";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A dragon's flame struck the player (original Rogue's fire_bolt(), 6d6) — see dragonFlame.ts. */
			readonly type: "player-flamed";
			readonly payload: { readonly damage: number };
	  }
	| {
			/** A dragon's bounced flame struck a monster — the player's hit, as original Rogue counts it. */
			readonly type: "enemy-flamed";
			readonly payload: { readonly target: EnemyName; readonly damage: number };
	  }
	| {
			/** A dragon's flame the player dodged with a save against magic. */
			readonly type: "flame-dodged";
			readonly payload: Record<string, never>;
	  }
	| {
			/** The glow passing into the monster just hit. */
			readonly type: "hands-stopped-glowing";
			readonly payload: Record<string, never>;
	  }
	| {
			/** Drinking a hallucination potion — see turnEnd/statusCountdowns.ts. Cosmetic only, no mechanical effect. */
			readonly type: "player-hallucinated";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** Fired the turn hallucinatingTurnsRemaining reaches 0 — see turnEnd/statusCountdowns.ts. */
			readonly type: "hallucination-faded";
			readonly payload: Record<string, never>;
	  }
	| {
			/** A hold monster scroll stopping one monster near the player until it is attacked — see items/scrolls/scrolls.ts. */
			readonly type: "enemy-held";
			readonly payload: { readonly target: EnemyKind };
	  }
	| {
			/** A vampire's or wraith's landed hit draining max HP (and HP) for good — see enemies/abilities/vitalityDrain.ts. */
			readonly type: "player-drained";
			readonly payload: {
				readonly by: "vampire" | "wraith";
				readonly maxHpLost: number;
			};
	  }
	| {
			/** A wraith's drain taking a level — logged before its player-drained. `level` is the level the player drops to. */
			readonly type: "player-level-drained";
			readonly payload: { readonly level: number };
	  }
	| {
			/** A medusa's ranged gaze landing — sets confusedTurnsRemaining, same field as player-confused (the confusion potion) but its own event/flavor text, same "same field, different source" idiom as the sleeping gas trap reusing paralyzedTurnsRemaining. See deriveEnemyTurnState. */
			readonly type: "player-gazed";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** A poisoned wound (a dart trap's dart, a scorpion's sting) costing strength — see strength.ts's derivePoisonDrain. */
			readonly type: "player-strength-drained";
			readonly payload: { readonly strengthLost: number };
	  }
	| {
			/** An ice monster's hit freezing a player who was not frozen yet — sets paralyzedTurnsRemaining, the same field as the paralysis potion and the sleeping gas trap. See enemies/abilities/iceMonsterFreeze.ts. */
			readonly type: "player-frozen";
			readonly payload: { readonly turns: number };
	  }
	| {
			/** A disguised xeroc fighting a player who can see — its disguise drops (original Rogue's "wait!  That's a xeroc!"). See enemies/abilities/xerocDisguise.ts. */
			readonly type: "xeroc-revealed";
			readonly payload: Record<string, never>;
	  }
	| {
			/** An attempt to move away from an adjacent, awake venus-flytrap — the turn is still spent struggling. See nextTurnState.ts's deriveMoveOutcome. */
			readonly type: "player-held";
			readonly payload: { readonly by: EnemyKind };
	  }
	| {
			/** A player melee attack that failed its to-hit roll — no damage, no side effects. See combat.ts's derivePlayerAttackState. */
			readonly type: "player-attack-missed";
			readonly payload: { readonly target: EnemyName };
	  }
	| {
			/** An adjacent enemy's whole attack turn in which every die failed its to-hit roll — no damage, no per-kind side effect (rust/lifesteal/drain). See enemyAttack.ts. */
			readonly type: "enemy-attack-missed";
			readonly payload: { readonly by: EnemyName };
	  };

/**
 * Cap on GameState.events: plenty for the shell's log lines while keeping
 * saves (a serialized GameState) from growing without bound.
 */
export const EVENT_LOG_LIMIT = 20;

/** The event log with new entries appended, oldest entries dropped past the cap. */
export const buildEventLog = (
	log: readonly GameEvent[],
	appended: readonly GameEvent[],
): readonly GameEvent[] => {
	if (appended.length === 0) {
		return log;
	}
	return [...log, ...appended].slice(-EVENT_LOG_LIMIT);
};

/** The state with `appended` added to its event log (see buildEventLog). */
export const deriveStateWithEvents = (
	state: GameState,
	appended: readonly GameEvent[],
): GameState => ({
	...state,
	events: buildEventLog(state.events, appended),
});

/**
 * A copy of `holder` — any value that gathers events while a turn is worked
 * out (an on-hit effect, an enemy's turn progress) — with `appended` after its
 * events. Unlike deriveStateWithEvents it keeps every event: the window is
 * applied once they reach the state.
 */
export const withEvents = <T extends { readonly events: readonly GameEvent[] }>(
	holder: T,
	appended: readonly GameEvent[],
): T =>
	appended.length === 0
		? holder
		: { ...holder, events: [...holder.events, ...appended] };
