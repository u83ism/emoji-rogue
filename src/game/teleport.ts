import { encodePointKey } from "../pointkey.ts";
import { createRng } from "../rng.ts";
import { deriveRoomEntryWakeState } from "./enemies/wakeMonster.ts";
import { buildEventLog, type TeleportSource } from "./events.ts";
import type { Enemy, GameState, Position } from "./state.ts";
import { deriveExploredState } from "./vision.ts";

/**
 * Every floor tile a teleport scroll (or teleport trap) may land on: not the
 * player's own tile, not one occupied by an enemy (the "enemies never share
 * the player's tile" invariant must survive teleporting too). Falls back to
 * the player's own tile only if the map has no other floor tile at all (tiny
 * arenas).
 */
const collectTeleportTargets = (state: GameState): readonly Position[] => {
	const occupied = new Set(
		state.enemies.map((enemy) => encodePointKey(enemy.x, enemy.y)),
	);
	const tiles: Position[] = [];
	for (let x = 0; x < state.terrain.length; x++) {
		const column = state.terrain[x] ?? [];
		for (let y = 0; y < column.length; y++) {
			if (column[y] !== 0) {
				continue;
			}
			if (x === state.player.x && y === state.player.y) {
				continue;
			}
			if (occupied.has(encodePointKey(x, y))) {
				continue;
			}
			tiles.push({ x, y });
		}
	}
	return tiles.length > 0 ? tiles : [state.player];
};

/**
 * Relocates the player to a random floor tile (consuming state.rng) and
 * refreshes the explored grid from the new position. Shared by the teleport
 * scroll (items/scrolls/scrolls.ts) and the teleport trap (traps/trapEffects.ts).
 */
export const deriveRandomTeleportState = (
	state: GameState,
	source: TeleportSource,
): GameState => {
	const targets = collectTeleportTargets(state);
	const rng = createRng(1).setState(state.rng);
	const target = targets[rng.getUniformInt(0, targets.length - 1)];
	if (target === undefined) {
		throw new Error(
			"unreachable: collectTeleportTargets always returns at least one tile",
		);
	}
	return deriveRoomEntryWakeState(
		deriveExploredState({
			...state,
			player: target,
			rng: rng.getState(),
			events: buildEventLog(state.events, [
				{
					type: "player-teleported",
					payload: { x: target.x, y: target.y, source },
				},
			]),
		}),
	);
};

/**
 * Forcibly relocates `target` to a random floor tile (same eligible-tile
 * rules as deriveRandomTeleportState — not the player's tile, not another enemy's)
 * and wakes it: landing somewhere unfamiliar and staying asleep would be an
 * odd combination. Used by the teleport wand (items/wands/wands.ts).
 */
export const deriveEnemyTeleportState = (
	state: GameState,
	target: Enemy,
): GameState => {
	const tiles = collectTeleportTargets(state);
	const rng = createRng(1).setState(state.rng);
	const destination = tiles[rng.getUniformInt(0, tiles.length - 1)];
	if (destination === undefined) {
		throw new Error(
			"unreachable: collectTeleportTargets always returns at least one tile",
		);
	}
	return {
		...state,
		enemies: state.enemies.map((enemy) =>
			enemy === target
				? {
						...enemy,
						x: destination.x,
						y: destination.y,
						awake: true,
						held: false,
					}
				: enemy,
		),
		rng: rng.getState(),
		events: buildEventLog(state.events, [
			{ type: "enemy-teleported", payload: { target: target.kind } },
		]),
	};
};
