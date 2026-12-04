// The running state an enemies' turn threads through every action (action.ts and
// its neighbours): kept apart from the action logic so the abilities can share it.

import type { RngState } from "../../../rng.ts";
import type { EnemyName, GameEvent } from "../../events.ts";
import type { Enemy, HeldItem, Position } from "../../state.ts";

/**
 * Everything the enemies' turn has changed on the player's side so far,
 * threaded through every enemy's every action (deriveEnemyTurnState folds it back
 * into GameState at the end). `died` cuts short all remaining actions.
 */
export interface EnemyTurnProgress {
	readonly rng: RngState;
	readonly playerHp: number;
	readonly playerMaxHp: number;
	readonly playerStrength: number;
	/** A wraith's drain can take a level — vitalityDrain.ts. */
	readonly playerLevel: number;
	readonly playerExperience: number;
	readonly playerConfusedTurnsRemaining: number;
	/** GameState.playerRunFlag — an ice monster's freeze clears it mid-turn, so later attackers get the bonus. */
	readonly playerRunFlag: boolean;
	readonly playerParalyzedTurnsRemaining: number;
	readonly flytrapHoldDamage: number;
	/** Some enemy acted against the player this turn (attacked, missed or stole) — ends the quiet natural healing waits for. */
	readonly playerAttacked: boolean;
	readonly goldCollected: number;
	readonly inventory: readonly HeldItem[];
	readonly events: readonly GameEvent[];
	readonly died: boolean;
	/** Monsters a dragon's bounced flame struck (dragonFlame.ts), dealt to after every monster has moved — the hit counts as the player's (enemies.ts). */
	readonly flameStrikes: readonly FlameStrike[];
}

/** One monster a flame struck, as it stood when the turn began. */
export interface FlameStrike {
	readonly target: Enemy;
	readonly name: EnemyName;
	readonly damage: number;
}

/** The acting enemy's own running state. `fled` removes it from the floor for good (thief/nymph). */
export interface EnemyActor {
	readonly position: Position;
	readonly hp: number;
	readonly fled: boolean;
	/** Enemy.confused as it stands now — a stumble may clear it mid-turn. */
	readonly confused: boolean;
}

export interface EnemyActionResult {
	readonly actor: EnemyActor;
	readonly progress: EnemyTurnProgress;
}
