import type { GameState } from "../../../game/state.ts";
import type { HungerStage } from "../../../game/turnEnd/hunger.ts";

// The words of the status bar (statusBar.tsx) above the map.

/** The hunger stage by name, as original Rogue's status() shows it; 普通 while fed is the modernized UI's own. */
export const HUNGER_STAGE_NAMES: Readonly<Record<HungerStage, string>> = {
	fed: "普通",
	hungry: "饥饿",
	weak: "虚弱",
	faint: "饥荒",
};

/** The floor the player is on ("B5"). */
export const formatFloorLabel = (floor: number): string => `B${floor}`;

/** Strength beside its run maximum ("16/16", "14/17" once poisoned). */
export const formatPlayerStrength = (state: GameState): string =>
	`${state.playerStrength}/${state.playerMaxStrength}`;

/** The player's experience level ("Lv.3"). */
export const formatLevelLabel = (level: number): string => `Lv.${level}`;
