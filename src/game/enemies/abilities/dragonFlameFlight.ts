// A dragon's flame in flight (dragonFlame.ts breathes it): where it bounces,
// whom it reaches, and what it does to them.

import {
	type RngState,
	rollIsWithinPercent,
	stepUniform,
} from "../../../rng.ts";
import {
	calculateEnemyLevelBonus,
	calculateMagicSaveChancePercent,
	calculatePlayerMagicSaveChancePercent,
} from "../../balance.ts";
import { calculateStrengthDamageBonus } from "../../combat/strength.ts";
import type { GameEvent } from "../../events.ts";
import { sumRingBonus } from "../../items/equipment/equipmentStats.ts";
import type { GameState, Position } from "../../state.ts";
import { toEnemyName } from "../../vision.ts";
import { ENEMY_STATS } from "../enemyStats.ts";
import type { EnemyTurnProgress } from "../turn/enemyTurnTypes.ts";

/** Original Rogue's BOLT_LENGTH: how many tiles a bolt flies, and how far (squared) a dragon breathes from. */
export const BOLT_LENGTH = 6;
const isFloor = (state: GameState, position: Position): boolean =>
	state.terrain[position.x]?.[position.y] === 0;

/** 6d6 off the rng — the flame's hurl dice. */
const rollFlameDamage = (
	rng: RngState,
): { readonly damage: number; readonly rng: RngState } => {
	let current = rng;
	let damage = 0;
	for (let die = 0; die < 6; die++) {
		const roll = stepUniform(current);
		current = roll.state;
		damage += Math.floor(roll.value * 6) + 1;
	}
	return { damage, rng: current };
};

/**
 * A dragon's flame in flight, as original Rogue's fire_bolt() started from
 * a monster: BOLT_LENGTH tiles, bouncing back off walls (a bounce costs no
 * length). It first can reach only the player; each bounce — unless it has
 * just struck something — switches it between reaching the player and
 * reaching monsters. A monster in reach saves against magic or is struck:
 * a dragon (the breather itself too) just turns it aside, any other takes
 * 6d6 plus the player's strength bonus (the original credits the player —
 * applied after the monsters' turn, enemies.ts). The player saves against
 * magic to dodge, or takes 6d6. A strike ends the flight.
 */
export const deriveFlameFlightProgress = (
	state: GameState,
	from: Position,
	direction: readonly [number, number],
	breathed: EnemyTurnProgress,
): EnemyTurnProgress => {
	let [deltaX, deltaY] = direction;
	let position = from;
	let reachesPlayer = true;
	let changed = false;
	let progress = breathed;
	const events: GameEvent[] = [...breathed.events];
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
				progress.rng,
				calculateMagicSaveChancePercent(level),
			);
			progress = { ...progress, rng: save.state };
			if (save.isWithin) {
				continue;
			}
			if (monster.kind === "dragon") {
				return { ...progress, events };
			}
			const roll = rollFlameDamage(progress.rng);
			return {
				...progress,
				rng: roll.rng,
				events,
				flameStrikes: [
					...progress.flameStrikes,
					{
						target: monster,
						name: toEnemyName(state, monster),
						damage:
							roll.damage +
							calculateStrengthDamageBonus(progress.playerStrength),
					},
				],
			};
		}
		if (
			reachesPlayer &&
			next.x === state.player.x &&
			next.y === state.player.y
		) {
			reachesPlayer = false;
			changed = !changed;
			const save = rollIsWithinPercent(
				progress.rng,
				calculatePlayerMagicSaveChancePercent(
					progress.playerLevel,
					sumRingBonus(progress.inventory, "protection-ring"),
				),
			);
			progress = { ...progress, rng: save.state };
			if (save.isWithin) {
				events.push({ type: "flame-dodged", payload: {} });
				continue;
			}
			const roll = rollFlameDamage(progress.rng);
			const playerHp = progress.playerHp - roll.damage;
			events.push({ type: "player-flamed", payload: { damage: roll.damage } });
			if (playerHp <= 0) {
				events.push({ type: "player-died", payload: { by: "dragon" } });
			}
			return {
				...progress,
				rng: roll.rng,
				playerHp,
				died: progress.died || playerHp <= 0,
				events,
			};
		}
	}
	return { ...progress, events };
};
