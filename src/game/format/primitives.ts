import {
	type DeathCause,
	ENEMY_KIND_VALUES,
	type EnemyKind,
	type EnemyName,
	ITEM_KIND_VALUES,
	type ItemKind,
	TRAP_KIND_VALUES,
	type TrapKind,
} from "../events.ts";

// The leaf checks the save and replay validators share: plain type guards
// over untrusted values (a parsed file is user-editable data on disk).

export const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/** Any integer, negative included — a cursed weapon/armor's bonus can go below 0. */
export const isInteger = (value: unknown): value is number =>
	typeof value === "number" && Number.isInteger(value);

export const isPositiveInteger = (value: unknown): value is number =>
	isInteger(value) && value > 0;

export const isNonNegativeInteger = (value: unknown): value is number =>
	isInteger(value) && value >= 0;

export const isFiniteNumber = (value: unknown): value is number =>
	typeof value === "number" && Number.isFinite(value);

export const isBooleanValue = (value: unknown): value is boolean =>
	typeof value === "boolean";

export const isText = (value: unknown): value is string =>
	typeof value === "string";

/** Membership test against a literal-value catalog, doubling as a type guard. */
export const isOneOf = <Member>(
	values: readonly Member[],
	value: unknown,
): value is Member => values.some((candidate) => candidate === value);

export const isEnemyKind = (value: unknown): value is EnemyKind =>
	isOneOf(ENEMY_KIND_VALUES, value);

export const isEnemyName = (value: unknown): value is EnemyName =>
	value === "something" || isEnemyKind(value);

export const isItemKind = (value: unknown): value is ItemKind =>
	isOneOf(ITEM_KIND_VALUES, value);

export const isDeathCause = (value: unknown): value is DeathCause =>
	isEnemyKind(value) ||
	isOneOf(["hunger", "trap", "hypothermia", "bolt"] as const, value);

export const isTrapKind = (value: unknown): value is TrapKind =>
	isOneOf(TRAP_KIND_VALUES, value);
