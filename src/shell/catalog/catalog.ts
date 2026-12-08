import type { DamageDice } from "../../game/combat/damage.ts";
import { ENEMY_GLYPHS } from "../../game/emoji/enemyGlyphs.ts";
import { ITEM_GLYPHS, TRAP_CELL } from "../../game/emoji/glyphs.ts";
import { ENEMY_STATS } from "../../game/enemies/enemyStats.ts";
import {
	ENEMY_KIND_VALUES,
	ITEM_KIND_VALUES,
	TRAP_KIND_VALUES,
} from "../../game/events.ts";
import { calculateEnemyFloorRange } from "../../game/floor/enemies.ts";
import type { Wording } from "../i18n/wording.ts";
import { toItemDrawShare } from "./catalogData.ts";
import {
	type CatalogText,
	formatSectionHead,
	ITEM_CATEGORY_ORDER,
	toItemCategory,
} from "./catalogText.ts";
import { buildEquipmentSection } from "./equipmentSection.ts";

// Builds the catalog document — docs/catalog.md in Japanese, and the
// in-game 図鑑 in every language — from the same tables the game runs on
// (balance.ts, glyphs.ts, enemyStats.ts) and one language's words
// (`text`, i18n/<language>/catalog/catalogText.ts; names from `wording`).
// docs/catalog.md's freshness is enforced by catalog.test.ts: the committed
// file must equal the Japanese output, so forgetting to regenerate after a
// balance change fails `npm test`. Regenerate with `npm run docs:catalog`.

/** "1d8/1d8/3d10" — one die per attack; a 0-count die (a hit that deals no damage) prints as "0". */
const formatAttacks = (attacks: readonly DamageDice[]): string =>
	attacks
		.map((dice) => (dice.count === 0 ? "0" : `${dice.count}d${dice.sides}`))
		.join("/");

const buildEnemySection = (wording: Wording, text: CatalogText): string =>
	[
		...formatSectionHead(text.enemies),
		...ENEMY_KIND_VALUES.map((kind) => {
			const stats = ENEMY_STATS[kind];
			const { firstFloor, lastFloor } = calculateEnemyFloorRange(kind);
			return `| ${ENEMY_GLYPHS[kind].glyph} | ${wording.gameNames.ENEMY_NAMES[kind]} | ${stats.level} | ${stats.armorClass} | ${formatAttacks(stats.attacks)} | ${stats.experience} | ${text.formatFloorRange(firstFloor, lastFloor)} | ${text.enemies.behavior[kind]} |`;
		}),
	].join("\n");

const buildItemSection = (wording: Wording, text: CatalogText): string =>
	[
		...formatSectionHead(text.items),
		...ITEM_CATEGORY_ORDER.flatMap((category) =>
			ITEM_KIND_VALUES.filter((kind) => toItemCategory(kind) === category).map(
				(kind) => {
					const entry = text.items.entries[kind];
					return `| ${ITEM_GLYPHS[kind].glyph} | ${entry.catalogName} | ${text.items.categoryNames[category]} | ${wording.gameNames.formatItemDisplayName(kind, [])} | ${text.formatSpawn(toItemDrawShare(kind))} | ${entry.effect} |`;
				},
			),
		),
	].join("\n");

const buildTrapSection = (wording: Wording, text: CatalogText): string =>
	[
		...formatSectionHead(text.traps),
		...TRAP_KIND_VALUES.map(
			(kind) =>
				`| ${TRAP_CELL.glyph} | ${wording.dungeonEventMessages.TRAP_NAMES[kind]} | ${text.traps.spawnDescription} | ${text.traps.effects[kind]} |`,
		),
	].join("\n");

/** The complete catalog document in one language — see the header comment for docs/catalog.md's freshness contract. */
export const buildCatalogMarkdown = (
	wording: Wording,
	text: CatalogText,
): string =>
	[
		text.documentTitle,
		"",
		text.generatedNote,
		"",
		buildEnemySection(wording, text),
		"",
		buildItemSection(wording, text),
		"",
		buildEquipmentSection(wording, text),
		"",
		buildTrapSection(wording, text),
		"",
	].join("\n");
