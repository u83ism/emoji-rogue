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
	const onFloor = (place: Position): boolean =>
		state.terrain[place.x]?.[place.y] === 0;
	const checks: readonly (readonly [string, boolean])[] = [
		["terrain", isSized(state.terrain)],
		["explored", isSized(state.explored)],
		["player", onFloor(state.player)],
		["playerHp", state.playerHp <= state.playerMaxHp],
		["playerStrength", state.playerStrength <= state.playerMaxStrength],
		["deepestFloor", state.deepestFloor >= state.floor],
		["stairs", onFloor(state.stairs)],
		["amulet", state.amulet === undefined || onFloor(state.amulet)],
		[
			"enemies",
			state.enemies.every(
				(living) => onFloor(living) && living.carried.every(onFloor),
			),
		],
		["items", state.items.every(onFloor)],
		["goldPiles", state.goldPiles.every(onFloor)],
		["traps", state.traps.every(onFloor)],
		[
			"hiddenTiles",
			state.hiddenTiles.every((tile) => state.terrain[tile.x]?.[tile.y] === 1),
		],
	];
	return checks.find(([, holds]) => !holds)?.[0];
};
