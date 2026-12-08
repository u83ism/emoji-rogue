import type { GameState } from "../../../game/state.ts";
import type { HungerStage } from "../../../game/turnEnd/hunger.ts";

// The words of the status bar (statusBar.tsx) above the map.

/**
 * The hunger stage by name, as original Rogue's status() shows "Hungry" /
 * "Weak" / "Faint". "普通" while fed is the modernized UI's own (the
 * developer's decision, 2026-12-03).
 */
export const HUNGER_STAGE_NAMES: Readonly<Record<HungerStage, string>> = {
	fed: "普通",
	hungry: "空腹",
	weak: "衰弱",
	faint: "飢餓",
};

/** The floor the player is on ("5F"). */
export const formatFloorLabel = (floor: number): string => `${floor}F`;

/** Strength beside its run maximum ("16/16", "14/17" once poisoned) — original Rogue's status line reads "Str: 16(16)". */
export const formatPlayerStrength = (state: GameState): string =>
	`${state.playerStrength}/${state.playerMaxStrength}`;

/** The player's experience level ("Lv.3"). */
export const formatLevelLabel = (level: number): string => `Lv.${level}`;
