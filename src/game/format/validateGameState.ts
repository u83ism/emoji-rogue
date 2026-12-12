import { err, ok, type Result } from "../../result.ts";
import type { RngState } from "../../rng.ts";
import { PLAYER_MAX_FOOD, STARVATION_TURNS } from "../balance.ts";
import { STRENGTH_MAX, STRENGTH_MIN } from "../combat/strength.ts";
import { XEROC_DISGUISES } from "../enemies/abilities/xerocDisguise.ts";
import type {
	DungeonRoom,
	Enemy,
	EnemySpeed,
	GameState,
	GoldPile,
	HiddenTile,
	Position,
	SensedItem,
	Trap,
} from "../state.ts";
import { HUNGER_STAGES } from "../turnEnd/hunger.ts";
import { checkItemNicknames, isAppearances } from "./appearanceCheck.ts";
import { findMisplacedField } from "./crossFieldChecks.ts";
import { isGameEvent } from "./eventPayloads.ts";
import { checkFloorItem, checkHeldItem } from "./itemChecks.ts";
import {
	isBooleanValue,
	isEnemyKind,
	isFiniteNumber,
	isItemKind,
	isOneOf,
	isText,
	isTrapKind,
} from "./primitives.ts";
import {
	arrayOf,
	type Check,
	gridOf,
	guarded,
	integer,
	literal,
	objectOf,
	optional,
	orUndefined,
	refine,
} from "./schema.ts";

const flag = guarded(isBooleanValue);
const count = integer({ min: 0 });
const positive = integer({ min: 1 });
const position = objectOf<Position>({ x: count, y: count });

const ENEMY_SPEEDS: readonly EnemySpeed[] = [
	"normal",
	"hasted",
	"slowed-acting",
	"slowed-resting",
];

const enemy = refine(
	objectOf<Enemy>({
		x: count,
		y: count,
		kind: guarded(isEnemyKind),
		hp: positive,
		maxHp: positive,
		awake: flag,
		speed: guarded((value) => isOneOf(ENEMY_SPEEDS, value)),
		held: flag,
		carried: arrayOf(checkFloorItem),
		mean: flag,
		gazeUsed: flag,
		confused: flag,
		cancelled: flag,
		invisible: flag,
		disguise: optional(guarded((value) => isOneOf(XEROC_DISGUISES, value))),
		goal: optional(objectOf<Position>({ x: integer(), y: integer() })),
	}),
	(checked) => checked.hp <= checked.maxHp,
);

const sensedItems: Check<readonly SensedItem[]> = (value) =>
	arrayOf(
		objectOf<SensedItem>({
			x: integer(),
			y: integer(),
			kind: guarded((kind) => kind === "food" || kind === "magic"),
		}),
	)(value).ok
		? ok([]) /* a detection's flash does not outlive the turn it was saved on */
		: err("");

/** Every GameState field, in the order a broken save reports the first bad one. */
const GAME_STATE = objectOf<GameState>({
	width: positive,
	height: positive,
	terrain: gridOf((cell): cell is number => cell === 0 || cell === 1),
	explored: gridOf(isBooleanValue),
	player: position,
	playerMaxHp: positive,
	playerHp: positive,
	playerLevel: positive,
	playerExperience: count,
	playerMaxStrength: integer({ min: STRENGTH_MIN, max: STRENGTH_MAX }),
	playerStrength: integer({ min: STRENGTH_MIN }),
	playerFood: integer({ min: -STARVATION_TURNS - 1, max: PLAYER_MAX_FOOD }),
	hungerStage: guarded((value) => isOneOf(HUNGER_STAGES, value)),
	confusedTurnsRemaining: count,
	levitationTurnsRemaining: count,
	blindTurnsRemaining: count,
	paralyzedTurnsRemaining: count,
	rooms: arrayOf(
		refine(
			objectOf<DungeonRoom>({
				x1: count,
				y1: count,
				x2: count,
				y2: count,
				dark: flag,
				maze: flag,
			}),
			(room) => room.x1 <= room.x2 && room.y1 <= room.y2,
		),
	),
	appearances: guarded(isAppearances),
	playerRunFlag: flag,
	frozen: flag,
	nextHitConfuses: flag,
	stuckTurnsRemaining: count,
	seeInvisibleTurnsRemaining: count,
	hasteTurnsRemaining: count,
	hasteMoveSpent: flag,
	detectMonstersTurnsRemaining: count,
	hallucinatingTurnsRemaining: count,
	floor: positive,
	deepestFloor: positive,
	playerName: guarded(isText),
	seed: guarded(isFiniteNumber),
	turnsOnCurrentFloor: count,
	wandererDelayTurns: count,
	wandererRollTurns: count,
	floorsWithoutFood: count,
	quietTurns: count,
	flytrapHoldDamage: count,
	stairs: position,
	amulet: orUndefined(position),
	hasAmulet: flag,
	enemies: arrayOf(enemy),
	items: arrayOf(checkFloorItem),
	inventory: arrayOf(checkHeldItem),
	nextItemId: positive,
	identifiedItemKinds: arrayOf(guarded(isItemKind)),
	sensedItems,
	knownItemIds: arrayOf(positive),
	itemNicknames: checkItemNicknames,
	throwShortcutItemId: orUndefined(positive),
	goldPiles: arrayOf(
		objectOf<GoldPile>({ x: count, y: count, amount: positive }),
	),
	goldCollected: count,
	traps: arrayOf(
		objectOf<Trap>({
			x: count,
			y: count,
			kind: guarded(isTrapKind),
			seen: flag,
		}),
	),
	hiddenTiles: arrayOf(
		objectOf<HiddenTile>({
			x: count,
			y: count,
			kind: guarded((kind) => kind === "door" || kind === "passage"),
		}),
	),
	events: arrayOf(guarded(isGameEvent)),
	rng: objectOf<RngState>({
		s0: guarded(isFiniteNumber),
		s1: guarded(isFiniteNumber),
		s2: guarded(isFiniteNumber),
		c: guarded(isFiniteNumber),
	}),
	/* a save is only ever written mid-run */
	status: literal("playing"),
});

/**
 * Checks that an untrusted value (a parsed save file) is a well-formed,
 * in-progress GameState, and rebuilds it from known fields only so unknown
 * extras never leak in. The error is the name of the first offending field
 * ("root" when it is not an object at all).
 */
export const validateGameState = (
	value: unknown,
): Result<GameState, string> => {
	const checked = GAME_STATE(value);
	if (!checked.ok) {
		return err(checked.error === "" ? "root" : checked.error);
	}
	const misplaced = findMisplacedField(checked.value);
	return misplaced === undefined ? checked : err(misplaced);
};
