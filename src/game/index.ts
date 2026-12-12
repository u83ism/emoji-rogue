// Public API for the game layer — for tools that drive the game outside the
// CLI shell (scripts/: the bot runner, replay checks, the catalog
// generator). Re-exports the shell's wording (src/shell/i18n/) too, so an
// embedder has a single import source instead of reaching into src/game/'s
// internals or past it into the shell.
//
// Internal: published under the package's "./game" export only so the
// scripts can share it. Its shape may change in any release — the version
// number promises nothing about it (decided 2026-12-12, for 1.1.0).

export type { Cell } from "../renderer/index.ts";
export { buildCatalogMarkdown } from "../shell/catalog/catalog.ts";
export {
	buildCatalogHtml,
	CATALOG_PAGE_FILES,
} from "../shell/catalog/catalogHtml.ts";
export { formatEvent } from "../shell/i18n/ja/eventMessages.ts";
export { formatItemDisplayName } from "../shell/i18n/ja/gameNames.ts";
export {
	formatHeldItemLabel,
	formatInventoryTitle,
	formatItemVerbLabel,
} from "../shell/i18n/ja/inventoryText.ts";
export { formatPlayerStrength } from "../shell/i18n/ja/statusText.ts";
export {
	formatStairsHint,
	INVENTORY_EMPTY_MESSAGE,
	ITEM_TARGET_PROMPT,
	THROW_DIRECTION_PROMPT,
	ZAP_DIRECTION_PROMPT,
} from "../shell/i18n/ja/systemMessages.ts";
export { LANGUAGES } from "../shell/i18n/language.ts";
export { JA_WORDING } from "../shell/i18n/wording.ts";
export {
	AMULET_FLOOR,
	PLAYER_HUNGER_WARNING_THRESHOLD,
	PLAYER_MAX_FOOD,
	PLAYER_MAX_HP,
	PLAYER_WEAK_THRESHOLD,
} from "./balance.ts";
export { buildFrameGrid } from "./emoji/frame.ts";
export {
	BLINDNESS_GLYPH,
	CONFUSION_GLYPH,
	DETECT_MONSTER_GLYPH,
	HALLUCINATION_GLYPH,
	LEVITATION_GLYPH,
	PARALYSIS_GLYPH,
} from "./emoji/glyphs.ts";
export type { EnemyKind, GameEvent, ItemKind } from "./events.ts";
export type { Replay } from "./format/replay.ts";
export { buildReplayGameState } from "./format/replay.ts";
export type { ReplayFileError } from "./format/replayFormat.ts";
export { parseReplayFileContent } from "./format/replayFormat.ts";
export type { SaveFileError } from "./format/saveFormat.ts";
export {
	buildSaveFileContent,
	parseSaveFileContent,
} from "./format/saveFormat.ts";
export {
	buildArenaGameState,
	buildDungeonGameState,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "./initialState.ts";
export {
	canThrowItem,
	filterScrollTargets,
	hasDirectionPrompt,
	type ItemVerb,
	listItemVerbs,
	toDirectedAction,
	toInventoryLetter,
	toItemVerbAction,
	toTargetedUseAction,
} from "./inventoryKeymap.ts";
export { calculatePlayerDefense } from "./items/equipment/equipmentStats.ts";
export { deriveNextTurnState } from "./nextTurnState.ts";
export { calculateScore } from "./score.ts";
export type {
	Action,
	Direction,
	Enemy,
	GameState,
	GameStatus,
	HeldItem,
	Item,
	Position,
} from "./state.ts";
