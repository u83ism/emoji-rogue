import { DIRECTION_VALUES, DIRECTION_VECTORS } from "../../game/directions.ts";
import type { WeaponKind } from "../../game/events.ts";
import { findEquippedWeapon } from "../../game/items/equipment/equipmentStats.ts";
import type {
	Action,
	Direction,
	GameState,
	HeldItem,
	Position,
} from "../../game/state.ts";
import { pickWeaponToEquip } from "../items/equipmentPolicy.ts";
import { isKnownCursed } from "../perception/itemKnowledge.ts";
import type { BotKnowledge, SeenEnemy } from "../perception/knowledge.ts";

/** The weapons worth throwing by hand: the ones that need no launcher and hit harder thrown than a punch — best first. */
const THROW_PREFERENCE_ORDER: readonly WeaponKind[] = [
	"shuriken",
	"spear",
	"dagger",
	"dart",
];

/** How far off a monster must be for the bot to take up its bow — a turn to draw it, and still a shot or two before the monster arrives. */
const DRAW_BOW_DISTANCE = 3;

/** A monster next to the player with no more estimated HP than this is shot point-blank rather than met with a weapon swap — about one arrow (2d3). */
const POINT_BLANK_HP = 4;

/** What the bot does at range: throw or shoot a missile, or switch weapons for it. */
export interface RangedDecision {
	readonly action: Action;
}

const calculateDistance = (from: Position, to: Position): number =>
	Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));

/**
 * The direction from the player straight along a row, column or diagonal to
 * `target` with nothing known in between (no wall seen, no monster seen) —
 * the only throws that can reach it, as a missile flies where it is aimed
 * (throw.ts).
 */
const findClearThrowDirection = (
	state: GameState,
	knowledge: BotKnowledge,
	target: Position,
): Direction | undefined => {
	const deltaX = Math.sign(target.x - state.player.x);
	const deltaY = Math.sign(target.y - state.player.y);
	const straight =
		deltaX === 0 ||
		deltaY === 0 ||
		Math.abs(target.x - state.player.x) === Math.abs(target.y - state.player.y);
	const direction = DIRECTION_VALUES.find((candidate) => {
		const [stepX, stepY] = DIRECTION_VECTORS[candidate];
		return stepX === deltaX && stepY === deltaY;
	});
	if (!straight || direction === undefined) {
		return undefined;
	}
	let x = state.player.x + deltaX;
	let y = state.player.y + deltaY;
	while (x !== target.x || y !== target.y) {
		const blocked =
			knowledge.knownTerrain[x]?.[y] !== 0 ||
			knowledge.enemies.some((enemy) => enemy.x === x && enemy.y === y);
		if (blocked) {
			return undefined;
		}
		x += deltaX;
		y += deltaY;
	}
	return direction;
};

const findNearestAwakeEnemy = (
	state: GameState,
	knowledge: BotKnowledge,
): SeenEnemy | undefined =>
	[...knowledge.enemies]
		.filter((enemy) => enemy.awake && !enemy.held)
		.sort(
			(first, second) =>
				calculateDistance(state.player, first) -
				calculateDistance(state.player, second),
		)[0];

const findHeldWeapon = (
	state: GameState,
	weaponKind: WeaponKind,
): Extract<HeldItem, { kind: "weapon" }> | undefined =>
	state.inventory.find(
		(item): item is Extract<HeldItem, { kind: "weapon" }> =>
			item.kind === "weapon" && item.weaponKind === weaponKind,
	);

const throwAt = (itemId: number, direction: Direction): RangedDecision => ({
	action: { type: "throw-item", payload: { itemId, direction } },
});

const wield = (itemId: number): RangedDecision => ({
	action: { type: "use-item", payload: { itemId } },
});

/**
 * Whether the bot should hold on to a wielded bow rather than go back to its
 * melee weapon: a monster known to be awake is in sight but not yet next to
 * the player — another shot may come.
 */
export const shouldKeepBow = (
	state: GameState,
	knowledge: BotKnowledge,
): boolean =>
	findEquippedWeapon(state.inventory)?.weaponKind === "short-bow" &&
	knowledge.enemies.some(
		(enemy) => enemy.awake && calculateDistance(state.player, enemy) >= 2,
	);

/**
 * The ranged move worth making at the nearest monster in sight known to be
 * awake, if any. With the bow in hand: shoot an arrow along a clear line —
 * point-blank only at a monster about one arrow from dead; one next to the
 * player otherwise gets the melee weapon drawn back. With anything else in
 * hand and the monster two or more tiles off in a clear line: throw a
 * missile of THROW_PREFERENCE_ORDER, or — three or more off, with arrows
 * held — take up the bow (unless the weapon in hand has shown a curse).
 */
export const decideRangedAttack = (
	state: GameState,
	knowledge: BotKnowledge,
): RangedDecision | undefined => {
	const target = findNearestAwakeEnemy(state, knowledge);
	if (target === undefined) {
		return undefined;
	}
	const distance = calculateDistance(state.player, target);
	const direction = findClearThrowDirection(state, knowledge, target);
	const wielded = findEquippedWeapon(state.inventory);
	const arrows = findHeldWeapon(state, "arrow");

	if (wielded?.weaponKind === "short-bow") {
		const shoot =
			direction !== undefined &&
			arrows !== undefined &&
			(distance >= 2 || target.estimatedHp <= POINT_BLANK_HP);
		if (shoot) {
			return throwAt(arrows.itemId, direction);
		}
		const melee =
			distance === 1 ? pickWeaponToEquip(state, new Set()) : undefined;
		return melee === undefined ? undefined : wield(melee);
	}

	if (direction === undefined || distance < 2) {
		return undefined;
	}
	for (const weaponKind of THROW_PREFERENCE_ORDER) {
		const missile = findHeldWeapon(state, weaponKind);
		if (missile !== undefined && !missile.equipped) {
			return throwAt(missile.itemId, direction);
		}
	}
	const bow = findHeldWeapon(state, "short-bow");
	const canSwap = wielded === undefined || !isKnownCursed(wielded);
	return bow !== undefined &&
		arrows !== undefined &&
		canSwap &&
		distance >= DRAW_BOW_DISTANCE
		? wield(bow.itemId)
		: undefined;
};
