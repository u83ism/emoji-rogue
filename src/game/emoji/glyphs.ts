import type { Cell, TileGlyphs } from "../../renderer/index.ts";
import type { ItemKind } from "../events.ts";

// Tile set limited to emoji already verified stable on a real terminal
// (docs/tasks/modernization.md Stage 5).
export const TERRAIN_GLYPHS: TileGlyphs = {
	0: { glyph: "🟫" },
	1: { glyph: "🧱" },
};
/* A passage (original Rogue's '#', apart from a room floor's '.'), so two
 * passages side by side never read as a room (本人, 2026-12-01). A painted
 * tile, not an emoji, since 2026-12-09: ⬛ (its first glyph) is also in
 * Cascadia Mono, Windows Terminal's default font, which drew it as a small
 * plain square at the left of its two columns (docs/emoji-policy.md's
 * criterion 5). Brighter than a remembered passage (REMEMBERED_PASSAGE_CELL)
 * so what is in sight stands out, and clear of the dark backgrounds
 * terminals start with (#0c0c0c, #181818, #1e1e1e, the browser's #000000). */
export const PASSAGE_CELL: Cell = { glyph: "　", bg: "#505050" };
export const FALLBACK_CELL: Cell = { glyph: "⚠️" };
export const PLAYER_CELL: Cell = { glyph: "🧑" };
/* Single-codepoint, Unicode 6.0 — inside the "technically stable" emoji
 * category docs/design.md restricts tiles to. */
export const DEAD_PLAYER_CELL: Cell = { glyph: "💀" };
/* Also single-codepoint, Unicode 6.0 — shown once the player surfaces with the amulet. */
export const WON_PLAYER_CELL: Cell = { glyph: "🎉" };
/* Enemy glyphs live in enemyGlyphs.ts (split out in milestone 101 once the
 * rationale comments for the full 26-kind roster pushed this file past the
 * 200-line structure-lint limit) — re-export kept out on purpose so
 * importers reach for the dedicated module directly. */
/* Staircase (single-codepoint, Unicode 6.0). One staircase leads both ways,
 * as in original Rogue — the down arrow it showed before the up/down split
 * went away, since going down is what it is mostly for. */
export const STAIRS_CELL: Cell = { glyph: "🔽" };
/* A found trap (original Rogue's '^'): the mouse trap, single-codepoint, Unicode 13.0 (registered in renderer/terminalProfile.ts). Chosen on screen by the developer over 🔺/⛔/💢 (2026-11-21). */
export const TRAP_CELL: Cell = { glyph: "🪤" };
/* A room's doorway (original Rogue's '+'): the door, single-codepoint, Unicode 6.0. Brought back 2026-11-21 to be judged on screen — sealed at milestone 2 for looking too like 🧱. */
export const DOOR_CELL: Cell = { glyph: "🚪" };
/** Something magic a magic detection potion sensed (original Rogue's MAGIC): sparkles, single-codepoint, Unicode 6.0 — kept by the developer over 🔮/🌟/🎇/🌀 (2026-11-21). */
export const MAGIC_CELL: Cell = { glyph: "✨" };
/* Amulet of Yendor: the nazar amulet (a ward against the evil eye — literally a 魔除け), single-codepoint, Unicode 11.0 — floors from AMULET_FLOOR down only. Replaced 💎 on 2026-12-09 (developer's choice: a gem named nothing of what it is; a real-world folk charm borrowed as a legendary one, like Wizardry's Murasama Blade the other way round). */
export const AMULET_CELL: Cell = { glyph: "🧿" };
/* Weapon uses a kitchen knife glyph (single-codepoint, no variation selector
 * needed) rather than the crossed-swords/dagger emoji, which both require
 * one — see docs/design.md's "avoid combining sequences" rule (re-verified
 * milestone 73: both 🗡️/⚔️ still need VS16). The defense equipment item
 * uses a safety vest for the same reason (🛡️ needs a variation selector) —
 * milestone 75 renamed the item itself from "shield"/盾 to "armor"/鎧 to
 * match the glyph, rather than keep hunting for a shield-shaped emoji that
 * doesn't exist under this stability bar. */
export const ITEM_GLYPHS: Readonly<Record<ItemKind, Cell>> = {
	"heal-potion": { glyph: "💊" },
	weapon: { glyph: "🔪" },
	armor: { glyph: "🦺" },
	"food-ration": { glyph: "🍖" },
	/* Same glyph as the ration: original Rogue draws all FOOD as ':', and the
	 * fruit is told apart only by its name once picked up (the developer's
	 * decision, 2026-12-03 — it had been 🍎). */
	fruit: { glyph: "🍖" },
	/* Same glyph as heal-potion, on purpose — poison is unidentified until drunk. */
	"poison-potion": { glyph: "💊" },
	/* Also the same glyph — strength is unidentified until drunk too. */
	"gain-strength-potion": { glyph: "💊" },
	/* Same glyph again — confusion is unidentified until drunk too. */
	"confusion-potion": { glyph: "💊" },
	/* Same glyph again — levitation is unidentified until drunk too. */
	"levitation-potion": { glyph: "💊" },
	/* Same glyph again — blindness is unidentified until drunk too. */
	"blindness-potion": { glyph: "💊" },
	/* Same glyph again — raise-level is unidentified until drunk too. */
	"raise-level-potion": { glyph: "💊" },
	/* Same glyph again — detect-monster is unidentified until drunk too. */
	"detect-monster-potion": { glyph: "💊" },
	/* Same glyph again — hallucination is unidentified until drunk too. */
	"hallucination-potion": { glyph: "💊" },
	/* Scroll: single-codepoint, Unicode 6.0. Every scroll kind shares this
	 * glyph — genre convention (Mystery Dungeon et al.) is that item art is
	 * fixed per category, and identity is conveyed by the name shown on
	 * pickup, not by varying the icon. Unlike wands/rings below, scrolls are
	 * not anonymous (their real name shows immediately), so the shared glyph
	 * carries no gameplay weight here — it's purely the genre convention. */
	"protect-armor-scroll": { glyph: "📜" },
	"teleport-scroll": { glyph: "📜" },
	"mapping-scroll": { glyph: "📜" },
	"identify-potion-scroll": { glyph: "📜" },
	"enchant-weapon-scroll": { glyph: "📜" },
	"enchant-armor-scroll": { glyph: "📜" },
	"remove-curse-scroll": { glyph: "📜" },
	/* Ring: single-codepoint, Unicode 6.0. */
	"regeneration-ring": { glyph: "💍" },
	/* Same glyph as the ring of regeneration — both are just "a ring" on the ground. */
	"sustenance-ring": { glyph: "💍" },
	/* Magic wand: single-codepoint, VS16-free, Emoji 13.0 — within the
	 * Emoji-15.1 ceiling (docs/emoji-policy.md ADR 2026-07-19). Replaces the
	 * earlier crystal-ball glyph, which was semantically a mismatch for
	 * "wand" but was the best fit under the old (Unicode-6.0) ceiling. */
	/* Every wand is just "a wand" on the ground — the same glyph for all of them. */
	"slow-wand": { glyph: "🪄" },
	/* Same glyph again — every wand is just "a wand" on the ground. */
	"teleport-wand": { glyph: "🪄" },
	/* Same glyph as the other rings — every ring is just "a ring" on the ground. */
	"stealth-ring": { glyph: "💍" },
	"aggravate-monster-ring": { glyph: "💍" },
	"protection-ring": { glyph: "💍" },
	"add-strength-ring": { glyph: "💍" },
	"sustain-strength-ring": { glyph: "💍" },
	"adornment-ring": { glyph: "💍" },
	"dexterity-ring": { glyph: "💍" },
	"increase-damage-ring": { glyph: "💍" },
	"teleportation-ring": { glyph: "💍" },
	"maintain-armor-ring": { glyph: "💍" },
	"restore-strength-potion": { glyph: "💊" },
	"extra-healing-potion": { glyph: "💊" },
	"haste-self-potion": { glyph: "💊" },
	"see-invisible-potion": { glyph: "💊" },
	"magic-detection-potion": { glyph: "💊" },
	"see-invisible-ring": { glyph: "💍" },
	"searching-ring": { glyph: "💍" },
	/* Same glyph again — every wand is just "a wand" on the ground. */
	"magic-missile-wand": { glyph: "🪄" },
	"polymorph-wand": { glyph: "🪄" },
	"cancellation-wand": { glyph: "🪄" },
	"invisibility-wand": { glyph: "🪄" },
	"drain-life-wand": { glyph: "🪄" },
	"lightning-wand": { glyph: "🪄" },
	"cold-wand": { glyph: "🪄" },
	"fire-wand": { glyph: "🪄" },
	"light-wand": { glyph: "🪄" },
	"nothing-wand": { glyph: "🪄" },
	"teleport-to-wand": { glyph: "🪄" },
	"haste-monster-wand": { glyph: "🪄" },
	/* Same scroll glyph as every other scroll kind — see the comment above. */
	"confuse-monster-scroll": { glyph: "📜" },
	"hold-monster-scroll": { glyph: "📜" },
	"sleep-scroll": { glyph: "📜" },
	"create-monster-scroll": { glyph: "📜" },
	"aggravate-monsters-scroll": { glyph: "📜" },
	"scare-monster-scroll": { glyph: "📜" },
	"food-detection-scroll": { glyph: "📜" },
	"identify-armor-scroll": { glyph: "📜" },
	"identify-weapon-scroll": { glyph: "📜" },
	"identify-ring-wand-scroll": { glyph: "📜" },
	"identify-scroll-scroll": { glyph: "📜" },
};
/* Money bag: single-codepoint, Unicode 6.0. */
export const GOLD_CELL: Cell = { glyph: "💰" };

/* Status-effect chip glyphs shown in chrome (src/shell/screens/playing/statusBar.tsx) —
 * exported here (not just inline in statusBar.tsx) so every consumer
 * shares one definition instead of hand-copying the emoji and silently
 * drifting (see docs/tasks/game.md milestone 78). Selection
 * rationale for each is in milestone 74 and docs/emoji-registry.md. */
export const CONFUSION_GLYPH = "💫";
export const LEVITATION_GLYPH = "🪽";
export const BLINDNESS_GLYPH = "🙈";
export const PARALYSIS_GLYPH = "⚡";
/** Frozen by an ice monster — the ice monster's own 🧊 (enemyGlyphs.ts), already registered as Unicode 13+. */
export const FROZEN_GLYPH = "🧊";
export const DETECT_MONSTER_GLYPH = "🔭";
/* Woozy face: single-codepoint, no VS16, Unicode 11.0 — CONFUSION_GLYPH(💫)
 * is already taken, and this project's other status chips are all
 * Unicode ≤10; kept anyway since no lower-Unicode glyph reads as "things
 * look wrong" without colliding with an existing chip (same exception
 * rationale as the vampire glyph in ENEMY_GLYPHS). */
export const HALLUCINATION_GLYPH = "🥴";

/**
 * Marks a currently-equipped weapon/armor/ring row in the inventory overlay
 * (src/shell/i18n/ja/inventoryText.ts) — same shared-glyph reasoning
 * as the status chips above. Single codepoint, no VS16, Unicode 6.0 (well
 * under the docs/emoji-policy.md ceiling); EAW Wide per Unicode's East Asian
 * Width data. Added 2026-07-19 (milestone 81) — still pending the real
 * Windows Terminal check the policy's step 5 calls for (this environment has
 * no tmux/PTY, same constraint noted in milestones 79/80).
 */
export const EQUIPPED_GLYPH = "✅";

// Out-of-sight layers use the full-width space (U+3000, East Asian Width
// Wide — a stable 2 columns) instead of emoji: ANSI dimming has no effect on
// color emoji, so remembered terrain is drawn as background-color silhouettes
// and unexplored cells as plain darkness.
export const UNEXPLORED_CELL: Cell = { glyph: "　" };
export const REMEMBERED_WALL_CELL: Cell = { glyph: "　", bg: "#666666" };
export const REMEMBERED_FLOOR_CELL: Cell = { glyph: "　", bg: "#262626" };
/* A remembered passage: between the room floor and the wall, so the two stay apart from memory too. */
export const REMEMBERED_PASSAGE_CELL: Cell = { glyph: "　", bg: "#3d3d3d" };
/* A landmark worth remembering: once seen, the staircase keeps its own
 * silhouette color so the player can navigate back to it. */
export const REMEMBERED_STAIRS_CELL: Cell = { glyph: "　", bg: "#26454a" };
/* A remembered doorway: a brown silhouette, telling the way out apart from the wall around it. */
export const REMEMBERED_DOOR_CELL: Cell = { glyph: "　", bg: "#5a3a1a" };
