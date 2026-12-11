import { drawIsWithinPercent, type Rng, toRng } from "../../rng.ts";
import {
	calculatePlayerMagicSaveChancePercent,
	THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME,
} from "../balance.ts";
import { drawGoldAmount } from "../floor/rooms.ts";
import { sumRingBonus } from "../items/equipment/equipmentStats.ts";
import type { Enemy, GameState, Position } from "../state.ts";
import { findRoomAt } from "../vision.ts";

// What a killed monster leaves behind: its pack, and a thief's gold —
// original Rogue's killed() and remove_mon(), each thing put down by fall().
// Split out of enemyPack.ts and combat.ts when the thief's gold began to
// fall on the floor like the pack (2026-12-10).

/** Whether (x, y) is a room's doorway — original Rogue's DOOR, never where a thing falls. */
const isDoorway = (state: GameState, x: number, y: number): boolean => {
	const room = findRoomAt(state.rooms, { x, y });
	return (
		room !== undefined &&
		!room.maze &&
		(x === room.x1 - 1 ||
			x === room.x2 + 1 ||
			y === room.y1 - 1 ||
			y === room.y2 + 1)
	);
};

/** Whether a dropped thing can land on (x, y): bare floor or passage, as fallpos() reads chat() — nothing lying there, no trap, no door, no staircase. */
const isBareFloor = (state: GameState, x: number, y: number): boolean => {
	const isAt = (position: Position): boolean =>
		position.x === x && position.y === y;
	return (
		state.terrain[x]?.[y] === 0 &&
		!isDoorway(state, x, y) &&
		!state.items.some(isAt) &&
		!state.goldPiles.some(isAt) &&
		!state.traps.some(isAt) &&
		!isAt(state.stairs) &&
		!(state.amulet !== undefined && isAt(state.amulet))
	);
};

/**
 * Where a thing dropped at `at` lands, as original Rogue's fallpos(): any
 * bare floor tile of the 3x3 around it but the player's, each equally
 * likely (rnd(++cnt) == 0, one roll per candidate, rows first) — undefined
 * when there is none, and the thing is lost.
 */
const pickFallPosition = (
	state: GameState,
	at: Position,
	rng: Rng,
): Position | undefined => {
	let picked: Position | undefined;
	let candidates = 0;
	for (let y = at.y - 1; y <= at.y + 1; y++) {
		for (let x = at.x - 1; x <= at.x + 1; x++) {
			const isPlayer = x === state.player.x && y === state.player.y;
			if (isPlayer || !isBareFloor(state, x, y)) {
				continue;
			}
			candidates++;
			if (rng.drawInt(0, candidates - 1) === 0) {
				picked = { x, y };
			}
		}
	}
	return picked;
};

/** A killed monster's pack falls around where it died (original Rogue's remove_mon() with fall()). Consumes state.rng. */
export const deriveCarriedItemsDropState = (
	state: GameState,
	enemy: Enemy,
): GameState => {
	if (enemy.carried.length === 0) {
		return state;
	}
	const rng = toRng(state.rng);
	let next = state;
	for (const item of enemy.carried) {
		const tile = pickFallPosition(next, enemy, rng);
		if (tile !== undefined) {
			next = { ...next, items: [...next.items, { ...item, ...tile }] };
		}
	}
	return { ...next, rng: rng.toState() };
};

/**
 * The gold a killed thief (original Rogue's leprechaun) leaves, as
 * killed(): only on the deepest floor reached so far (never while climbing
 * back up — the guard against farming them on the way out) and only when
 * there is a place for it (fallpos()). One gold pile's worth, and
 * THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME of them when the player passes a magic
 * save, put into its pack — so it falls beside where it died, with nothing
 * said, for the player to walk over and pick up.
 */
export const deriveThiefGoldDropState = (
	state: GameState,
	thief: Enemy,
): GameState => {
	if (state.floor < state.deepestFloor) {
		return state;
	}
	const rng = toRng(state.rng);
	if (pickFallPosition(state, thief, rng) === undefined) {
		return { ...state, rng: rng.toState() };
	}
	let amount = drawGoldAmount(rng, state.floor);
	const savedAgainstMagic = drawIsWithinPercent(
		rng,
		calculatePlayerMagicSaveChancePercent(
			state.playerLevel,
			sumRingBonus(state.inventory, "protection-ring"),
		),
	);
	if (savedAgainstMagic) {
		for (let i = 1; i < THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME; i++) {
			amount += drawGoldAmount(rng, state.floor);
		}
	}
	const tile = pickFallPosition(state, thief, rng);
	return {
		...state,
		rng: rng.toState(),
		goldPiles:
			tile === undefined
				? state.goldPiles
				: [...state.goldPiles, { ...tile, amount }],
	};
};
