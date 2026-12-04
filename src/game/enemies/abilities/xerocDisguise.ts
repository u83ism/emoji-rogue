import type { Rng } from "../../../rng.ts";
import { AMULET_FLOOR } from "../../balance.ts";
import { buildEventLog } from "../../events.ts";
import type { Enemy, GameState } from "../../state.ts";
import type { EnemyTurnProgress } from "../turn/enemyTurnTypes.ts";

/**
 * What a xeroc passes itself off as — original Rogue's rnd_thing(): one of
 * these, the amulet only from AMULET_FLOOR down (the last entry, left out
 * of the draw above it).
 */
export const XEROC_DISGUISES = [
	"potion",
	"scroll",
	"ring",
	"wand",
	"food",
	"weapon",
	"armor",
	"stairs",
	"gold",
	"amulet",
] as const;

export type XerocDisguise = (typeof XEROC_DISGUISES)[number];

/** A newborn xeroc's disguise on `floor` (original Rogue's new_monster() calling rnd_thing()). Consumes `rng` once. */
export const drawXerocDisguise = (rng: Rng, floor: number): XerocDisguise => {
	const count =
		floor >= AMULET_FLOOR ? XEROC_DISGUISES.length : XEROC_DISGUISES.length - 1;
	const disguise = XEROC_DISGUISES[rng.getUniformInt(0, count - 1)];
	if (disguise === undefined) {
		throw new Error("unreachable: the index is drawn within XEROC_DISGUISES");
	}
	return disguise;
};

/** Whether fighting the player drops `enemy`'s disguise: it wears one and the player can see (original Rogue's fight()/attack() check ISBLIND). */
export const isXerocUnmasked = (
	state: Pick<GameState, "blindTurnsRemaining">,
	enemy: Enemy,
): boolean => enemy.disguise !== undefined && state.blindTurnsRemaining === 0;

/** `enemy` with its disguise dropped. */
export const removeDisguise = (enemy: Enemy): Enemy => {
	const { disguise: _dropped, ...revealed } = enemy;
	return revealed;
};

/** The state after a xeroc is unmasked, and the target as it stands in it (deriveXerocUnmaskingResult). */
export interface XerocUnmaskingResult {
	readonly state: GameState;
	readonly target: Enemy;
}

/**
 * The player swinging at or throwing at a disguised xeroc, as original
 * Rogue's fight(): before any roll, the xeroc wakes (runto()) and, unless
 * the player is blind, its disguise drops with xeroc-revealed ("wait!
 * That's a xeroc!"). Returns the state and the target as it stands in it.
 */
export const deriveXerocUnmaskingResult = (
	state: GameState,
	target: Enemy,
): XerocUnmaskingResult => {
	if (!isXerocUnmasked(state, target)) {
		return { state, target };
	}
	const revealed: Enemy = {
		...removeDisguise(target),
		awake: true,
		held: false,
	};
	return {
		state: {
			...state,
			enemies: state.enemies.map((enemy) =>
				enemy === target ? revealed : enemy,
			),
			quietTurns: 0,
			events: buildEventLog(state.events, [
				{ type: "xeroc-revealed", payload: {} },
			]),
		},
		target: revealed,
	};
};

/** The turn's progress, and whether the xeroc showed itself by fighting. */
export interface XerocRevealResult {
	readonly progress: EnemyTurnProgress;
	readonly unmasked: boolean;
}

/**
 * One enemy's turn folded into the running progress (enemies.ts), as
 * original Rogue's attack(): `after` is the turn run from `before` with
 * playerAttacked cleared, so it tells whether this enemy fought the player.
 * If it was a disguised xeroc and the player can see, xeroc-revealed goes
 * in ahead of what it did, and `unmasked` tells the caller to drop the
 * disguise.
 */
export const deriveXerocRevealResult = (
	state: GameState,
	enemy: Enemy,
	before: EnemyTurnProgress,
	after: EnemyTurnProgress,
): XerocRevealResult => {
	const unmasked = after.playerAttacked && isXerocUnmasked(state, enemy);
	return {
		progress: {
			...after,
			playerAttacked: before.playerAttacked || after.playerAttacked,
			events: unmasked
				? [
						...before.events,
						{ type: "xeroc-revealed", payload: {} },
						...after.events.slice(before.events.length),
					]
				: after.events,
		},
		unmasked,
	};
};
