import type { RngState } from "../../rng.ts";
import { ARROW_TRAP_DAMAGE_DICE, DART_TRAP_DAMAGE_DICE } from "../balance.ts";
import { rollDamageDice, rollToHit } from "../combat/damage.ts";
import {
	calculateArrowTrapHitChancePercent,
	calculateDartTrapHitChancePercent,
} from "../combat/hitChance.ts";
import {
	deriveStateWithEvents,
	type GameEvent,
	type TrapKind,
} from "../events.ts";
import type { GameState } from "../state.ts";
import { TRAP_SIDE_EFFECTS } from "./trapEffects.ts";

/**
 * The HP a sprung \`kind\` costs: a poison dart or an arrow first rolls to
 * hit (armor helps) and then its dice, 0 on a miss; every other kind costs
 * none and consumes no rng.
 */
const rollTrapDamage = (
	state: GameState,
	kind: TrapKind,
): { readonly damage: number; readonly rng: RngState } => {
	if (kind !== "dart" && kind !== "arrow") {
		return { damage: 0, rng: state.rng };
	}
	const hitRoll = rollToHit(
		state.rng,
		kind === "dart"
			? calculateDartTrapHitChancePercent(state.playerLevel, state.inventory)
			: calculateArrowTrapHitChancePercent(state.playerLevel, state.inventory),
	);
	return hitRoll.hit
		? rollDamageDice(
				hitRoll.rng,
				kind === "dart" ? DART_TRAP_DAMAGE_DICE : ARROW_TRAP_DAMAGE_DICE,
				0,
				0,
			)
		: { damage: 0, rng: hitRoll.rng };
};

/**
 * Springs the trap under the player's feet, as original Rogue's
 * be_trapped(): it becomes seen — drawn from now on — and stays armed for
 * the next step onto it. A poison dart or an arrow may cost HP
 * (rollTrapDamage); a fatal one ends the run with player-died(by: "trap"),
 * and deriveNextTurnState's move case checks status right after this, so enemies
 * never get a same-turn hit on an already-dead player. The kind's
 * TRAP_SIDE_EFFECTS entry then applies: a trapdoor drops to the next floor,
 * a teleport trap moves the player at random, a bear trap holds them
 * (stuckTurnsRemaining), sleeping gas puts them to sleep, a rust trap rusts
 * the worn armor, a hit dart may poison, a missed arrow drops, and a
 * mysterious trap only gives a sensation. While levitating, no trap
 * triggers at all — the player floats over it.
 */
export const deriveTrapTriggerState = (state: GameState): GameState => {
	if (state.levitationTurnsRemaining > 0) {
		return state;
	}
	const trap = state.traps.find(
		(candidate) =>
			candidate.x === state.player.x && candidate.y === state.player.y,
	);
	if (trap === undefined) {
		return state;
	}
	const { damage, rng } = rollTrapDamage(state, trap.kind);
	const playerHp = state.playerHp - damage;
	const events: GameEvent[] = [
		{ type: "trap-triggered", payload: { kind: trap.kind, damage } },
	];
	if (playerHp <= 0) {
		events.push({ type: "player-died", payload: { by: "trap" } });
	}
	const afterTrap: GameState = deriveStateWithEvents(
		{
			...state,
			playerHp: Math.max(0, playerHp),
			rng,
			traps: state.traps.map((candidate) =>
				candidate === trap ? { ...candidate, seen: true } : candidate,
			),
			status: playerHp <= 0 ? "dead" : state.status,
		},
		events,
	);
	if (afterTrap.status !== "playing") {
		return afterTrap;
	}
	const sideEffect = TRAP_SIDE_EFFECTS[trap.kind];
	return sideEffect === undefined ? afterTrap : sideEffect(afterTrap, damage);
};
