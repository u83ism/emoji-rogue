import {
	canStepBetween,
	DIRECTION_VALUES,
	DIRECTION_VECTORS,
} from "../../game/directions.ts";
import { type ItemKind, isWandKind } from "../../game/events.ts";
import type {
	Action,
	Direction,
	GameState,
	HeldItem,
	Position,
} from "../../game/state.ts";
import { encodePointKey } from "../../pointkey.ts";
import { buildStepDistanceMap } from "../pathfinding.ts";
import {
	findHeldKnownItem,
	findKnownKind,
	mayHaveCharges,
} from "../perception/itemKnowledge.ts";
import type { BotKnowledge, SeenEnemy } from "../perception/knowledge.ts";
import {
	calculateEnemyDamagePerTurn,
	calculateTurnsToDefeat,
	findAwakeEnemiesWithinReach,
	isFightTooRisky,
} from "./fightOdds.ts";

/** What the bot does to get out of a fight it expects to lose. */
export interface EscapeDecision {
	readonly action: Action;
}

/** Potions drunk mid-fight, best first. */
const HEALING_POTION_KINDS: readonly ItemKind[] = [
	"extra-healing-potion",
	"heal-potion",
];

/**
 * Wands zapped at the worst monster in reach, best first: sending it away,
 * halving its actions, then plain damage. Drain life is left out (it costs
 * half the player's own HP), and so are the gambles (polymorph) and the ones
 * that help the monster.
 */
const ESCAPE_WAND_KINDS: readonly ItemKind[] = [
	"teleport-wand",
	"slow-wand",
	"magic-missile-wand",
	"cold-wand",
	"fire-wand",
	"lightning-wand",
];

/** Scrolls read in a pinch: stopping the monsters around, then leaving for another spot on the floor. */
const ESCAPE_SCROLL_KINDS: readonly ItemKind[] = [
	"hold-monster-scroll",
	"teleport-scroll",
];

const toDirection = (from: Position, to: Position): Direction | undefined =>
	DIRECTION_VALUES.find((direction) => {
		const [dx, dy] = DIRECTION_VECTORS[direction];
		return from.x + dx === to.x && from.y + dy === to.y;
	});

/** The opponent expected to cost the most HP before it falls. */
const findWorstOpponent = (
	state: GameState,
	opponents: readonly SeenEnemy[],
): SeenEnemy | undefined =>
	[...opponents].sort(
		(first, second) =>
			calculateEnemyDamagePerTurn(state, second) *
				calculateTurnsToDefeat(state, second) -
			calculateEnemyDamagePerTurn(state, first) *
				calculateTurnsToDefeat(state, first),
	)[0];

/**
 * The step that takes the player out of every opponent's reach and closest
 * to the stairs it has seen — or, standing on them, taking them. Undefined
 * when the stairs are not known yet or the player cannot outrun the
 * opponents: held by a flytrap, stuck in a bear trap, or facing a hasted
 * monster (which catches up and still strikes).
 */
const findFleeAction = (
	state: GameState,
	knowledge: BotKnowledge,
	opponents: readonly SeenEnemy[],
): Action | undefined => {
	const stairs = knowledge.stairs;
	if (
		stairs === undefined ||
		state.stuckTurnsRemaining > 0 ||
		state.flytrapHoldDamage > 0 ||
		opponents.some((enemy) => enemy.speed === "hasted")
	) {
		return undefined;
	}
	if (state.player.x === stairs.x && state.player.y === stairs.y) {
		return state.levitationTurnsRemaining > 0
			? undefined
			: { type: state.hasAmulet ? "ascend" : "descend" };
	}
	const distances = buildStepDistanceMap(knowledge.knownTerrain, stairs);
	let best: { direction: Direction; distance: number } | undefined;
	for (const direction of DIRECTION_VALUES) {
		const [dx, dy] = DIRECTION_VECTORS[direction];
		const step = { x: state.player.x + dx, y: state.player.y + dy };
		const distance = distances.get(encodePointKey(step.x, step.y));
		const free =
			distance !== undefined &&
			canStepBetween(knowledge.knownTerrain, state.player, step) &&
			knowledge.enemies.every(
				(enemy) =>
					Math.max(Math.abs(enemy.x - step.x), Math.abs(enemy.y - step.y)) >
					(opponents.includes(enemy) ? 1 : 0),
			);
		if (free && (best === undefined || distance < best.distance)) {
			best = { direction, distance };
		}
	}
	return best === undefined
		? undefined
		: { type: "move", payload: { direction: best.direction } };
};

const toUseItemDecision = (
	itemId: number,
	direction?: Direction,
): EscapeDecision => ({
	action: {
		type: "use-item",
		payload: direction === undefined ? { itemId } : { itemId, direction },
	},
});

/**
 * How to get out of the fight in reach, if it is expected to cost more HP
 * than the bot will risk (fightOdds.ts's isFightTooRisky): drink a healing
 * potion, zap the worst opponent with a wand known to help, read a hold
 * monster or teleport scroll, run for the stairs — and failing all that,
 * gamble on an unidentified wand. Undefined means fight on: there is no
 * danger, or no way out.
 */
export const decideEscape = (
	state: GameState,
	knowledge: BotKnowledge,
): EscapeDecision | undefined => {
	const opponents = findAwakeEnemiesWithinReach(state, knowledge);
	if (opponents.length === 0 || !isFightTooRisky(state, opponents)) {
		return undefined;
	}

	const potion = findHeldKnownItem(state, HEALING_POTION_KINDS);
	if (potion !== undefined && state.playerHp < state.playerMaxHp) {
		return toUseItemDecision(potion.itemId);
	}

	const worst = findWorstOpponent(state, opponents);
	const direction =
		worst === undefined ? undefined : toDirection(state.player, worst);
	const charged = (item: HeldItem): boolean =>
		mayHaveCharges(state, item, knowledge.emptyWandIds);
	const wand = findHeldKnownItem(state, ESCAPE_WAND_KINDS, charged);
	if (wand !== undefined && direction !== undefined) {
		return toUseItemDecision(wand.itemId, direction);
	}

	const scroll = findHeldKnownItem(state, ESCAPE_SCROLL_KINDS);
	if (scroll !== undefined) {
		return toUseItemDecision(scroll.itemId);
	}

	const flee = findFleeAction(state, knowledge, opponents);
	if (flee !== undefined) {
		return { action: flee };
	}

	const unknownWand = state.inventory.find(
		(item) =>
			isWandKind(item.kind) &&
			findKnownKind(state, item) === undefined &&
			charged(item),
	);
	return unknownWand !== undefined && direction !== undefined
		? toUseItemDecision(unknownWand.itemId, direction)
		: undefined;
};
