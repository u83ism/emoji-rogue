import { rollIsWithinPercent, stepUniform } from "../../../rng.ts";
import {
	calculateEnemyLevelBonus,
	calculateMagicSaveChancePercent,
	calculatePlayerMagicSaveChancePercent,
} from "../../balance.ts";
import { deriveEnemyHitState } from "../../combat/combat.ts";
import { calculateStrengthDamageBonus } from "../../combat/strength.ts";
import { DIRECTION_VECTORS } from "../../directions.ts";
import { ENEMY_STATS } from "../../enemies/enemyStats.ts";
import { type BoltKind, deriveStateWithEvents } from "../../events.ts";
import type { Direction, GameState, Position } from "../../state.ts";
import { toEnemyName } from "../../vision.ts";
import { sumRingBonus } from "../equipment/equipmentStats.ts";

/** Original Rogue's BOLT_LENGTH: how many tiles a bolt flies. */
const BOLT_LENGTH = 6;

const isFloor = (state: GameState, position: Position): boolean =>
	state.terrain[position.x]?.[position.y] === 0;

/** 6d6 off the state's rng — a bolt's hurl dice. */
const rollBoltDamage = (
	state: GameState,
): { damage: number; state: GameState } => {
	let rng = state.rng;
	let damage = 0;
	for (let die = 0; die < 6; die++) {
		const roll = stepUniform(rng);
		rng = roll.state;
		damage += Math.floor(roll.value * 6) + 1;
	}
	return { damage, state: { ...state, rng } };
};

/**
 * A bolt zapped by the player, as original Rogue's fire_bolt() from the
 * hero: BOLT_LENGTH tiles \`direction\`, bouncing back off walls (a bounce
 * costs no length). It first can reach only monsters; each bounce — unless
 * it has just met something — switches it between reaching monsters and
 * reaching the player. A monster it meets saves against magic (the bolt
 * whizzes past, waking it) or is struck: a dragon turns a flame aside, any
 * other takes 6d6 plus the player's strength bonus as the player's own hit
 * (hit_monster()). Coming back at the player, it is dodged with a save
 * against magic or deals 6d6. A strike ends the flight.
 */
export const deriveBoltState = (
	start: GameState,
	direction: Direction,
	kind: BoltKind,
): GameState => {
	let [deltaX, deltaY] = DIRECTION_VECTORS[direction];
	let state = start;
	let position: Position = start.player;
	let reachesPlayer = false;
	let changed = false;
	for (let flown = 0; flown < BOLT_LENGTH; ) {
		const next = { x: position.x + deltaX, y: position.y + deltaY };
		position = next;
		if (!isFloor(state, next)) {
			if (!changed) {
				reachesPlayer = !reachesPlayer;
			}
			changed = false;
			deltaX = -deltaX;
			deltaY = -deltaY;
			continue;
		}
		flown++;
		const monster = state.enemies.find(
			(enemy) => enemy.x === next.x && enemy.y === next.y,
		);
		if (!reachesPlayer && monster !== undefined) {
			reachesPlayer = true;
			changed = !changed;
			const level =
				ENEMY_STATS[monster.kind].level + calculateEnemyLevelBonus(state.floor);
			const save = rollIsWithinPercent(
				state.rng,
				calculateMagicSaveChancePercent(level),
			);
			state = { ...state, rng: save.state };
			const name = toEnemyName(state, monster);
			if (save.isWithin) {
				state = deriveStateWithEvents(
					{
						...state,
						enemies: state.enemies.map((enemy) =>
							enemy === monster
								? { ...enemy, awake: true, held: false }
								: enemy,
						),
					},
					[{ type: "bolt-missed", payload: { kind, target: name } }],
				);
				continue;
			}
			if (monster.kind === "dragon" && kind === "flame") {
				return deriveStateWithEvents(state, [
					{ type: "bolt-deflected", payload: {} },
				]);
			}
			const roll = rollBoltDamage(state);
			const damage =
				roll.damage + calculateStrengthDamageBonus(state.playerStrength);
			return deriveEnemyHitState(roll.state, monster, damage, {
				type: "bolt-hit",
				payload: { kind, target: name, damage },
			});
		}
		if (
			reachesPlayer &&
			next.x === state.player.x &&
			next.y === state.player.y
		) {
			reachesPlayer = false;
			changed = !changed;
			const save = rollIsWithinPercent(
				state.rng,
				calculatePlayerMagicSaveChancePercent(
					state.playerLevel,
					sumRingBonus(state.inventory, "protection-ring"),
				),
			);
			state = { ...state, rng: save.state };
			if (save.isWithin) {
				state = deriveStateWithEvents(state, [
					{ type: "bolt-dodged", payload: { kind } },
				]);
				continue;
			}
			const roll = rollBoltDamage(state);
			const playerHp = roll.state.playerHp - roll.damage;
			const struck = deriveStateWithEvents(
				{ ...roll.state, playerHp: Math.max(0, playerHp) },
				[{ type: "player-bolted", payload: { kind, damage: roll.damage } }],
			);
			return playerHp > 0
				? struck
				: deriveStateWithEvents({ ...struck, status: "dead" }, [
						{ type: "player-died", payload: { by: "bolt" } },
					]);
		}
	}
	return state;
};

/** A wand of fire (original Rogue's WS_FIRE): a flame bolt \`direction\` (deriveBoltState). Zapping it names it. */
export const deriveUseFireWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState =>
	direction === undefined
		? state
		: { ...deriveBoltState(state, direction, "flame") };

/** A wand of cold: a ice bolt `direction` (deriveBoltState). Zapping it names it. */
export const deriveUseColdWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState =>
	direction === undefined
		? state
		: { ...deriveBoltState(state, direction, "ice") };

/** A wand of lightning: a bolt bolt `direction` (deriveBoltState). Zapping it names it. */
export const deriveUseLightningWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState =>
	direction === undefined
		? state
		: { ...deriveBoltState(state, direction, "bolt") };
