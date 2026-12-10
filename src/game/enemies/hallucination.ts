import { ENEMY_KIND_VALUES, type EnemyKind } from "../events.ts";
import type { Position } from "../state.ts";

// What a monster seems to be while the player hallucinates. Shared by the map
// (emoji/enemyCells.ts) and the log (vision.ts's toEnemyName), so a message
// names the same false monster the map draws — original Rogue's set_mname()
// reads the monster's name off the character on the screen.

/**
 * A deterministic pseudo-random pick from `choices` for the monster at
 * `position`, derived from its position and turnsOnCurrentFloor rather than
 * Math.random() — the frame must stay a pure function of state, so "looks
 * different each turn" comes from turnsOnCurrentFloor changing every turn,
 * not from actual randomness.
 */
export const pickHallucinated = <T>(
	position: Position,
	turnsOnCurrentFloor: number,
	choices: readonly T[],
): T => {
	const index =
		(position.x * 7 + position.y * 13 + turnsOnCurrentFloor) % choices.length;
	const choice = choices[index];
	if (choice === undefined) {
		throw new Error("unreachable: index is derived modulo choices.length");
	}
	return choice;
};

/** The monster the one at `position` seems to be while hallucinating. Its real kind, hp and behavior are untouched. */
export const pickHallucinatedEnemyKind = (
	position: Position,
	turnsOnCurrentFloor: number,
): EnemyKind =>
	pickHallucinated(position, turnsOnCurrentFloor, ENEMY_KIND_VALUES);
