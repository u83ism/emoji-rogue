import type { GameState } from "../../../game/state.ts";
import type { HungerStage } from "../../../game/turnEnd/hunger.ts";

// The words of the status bar (statusBar.tsx) above the map.

/** The hunger stage by name, as original Rogue's status() shows it; "Fed" while fed is the modernized UI's own. */
export const HUNGER_STAGE_NAMES: Readonly<Record<HungerStage, string>> = {
	fed: "Fed",
	hungry: "Hungry",
	weak: "Weak",
	faint: "Faint",
};

/** The dungeon level the player is on (status()'s "Level: 5"). */
export const formatFloorLabel = (floor: number): string => `Level ${floor}`;

/** Strength beside its run maximum, as status() writes it ("Str: 16(16)"). */
export const formatPlayerStrength = (state: GameState): string =>
	`${state.playerStrength}(${state.playerMaxStrength})`;

/** The player's experience level, as status()'s "Exp" (without the points: "Exp 3"). */
export const formatLevelLabel = (level: number): string => `Exp ${level}`;
