import type { GameState, Position } from "../state.ts";

/**
 * The checks between fields, once every field is well-formed on its own: the
 * grids are width×height, things stand on floor (secret doors and passages
 * on wall), hp and strength under their caps. The first that fails names its field.
 */
export const findMisplacedField = (state: GameState): string | undefined => {
	const isSized = (grid: readonly (readonly unknown[])[]): boolean =>
		grid.length === state.width &&
		grid.every((column) => column.length === state.height);
	const isOnFloor = (place: Position): boolean =>
		state.terrain[place.x]?.[place.y] === 0;
	const checks: readonly (readonly [string, boolean])[] = [
		["terrain", isSized(state.terrain)],
		["explored", isSized(state.explored)],
		["player", isOnFloor(state.player)],
		["playerHp", state.playerHp <= state.playerMaxHp],
		["playerStrength", state.playerStrength <= state.playerMaxStrength],
		["deepestFloor", state.deepestFloor >= state.floor],
		["stairs", isOnFloor(state.stairs)],
		["amulet", state.amulet === undefined || isOnFloor(state.amulet)],
		[
			"enemies",
			state.enemies.every(
				(living) => isOnFloor(living) && living.carried.every(isOnFloor),
			),
		],
		["items", state.items.every(isOnFloor)],
		["goldPiles", state.goldPiles.every(isOnFloor)],
		["traps", state.traps.every(isOnFloor)],
		[
			"hiddenTiles",
			state.hiddenTiles.every((tile) => state.terrain[tile.x]?.[tile.y] === 1),
		],
	];
	return checks.find(([, holds]) => !holds)?.[0];
};
