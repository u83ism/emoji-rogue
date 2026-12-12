import { err, ok, type Result } from "../../result.ts";
import { DIRECTION_VALUES } from "../directions.ts";
import type { Action, Direction } from "../state.ts";
import {
	isFiniteNumber,
	isPositiveInteger,
	isRecord,
	isText,
} from "./primitives.ts";
import type { Replay } from "./replay.ts";

const isDirection = (value: unknown): value is Direction =>
	DIRECTION_VALUES.some((direction) => direction === value);

const isAction = (value: unknown): value is Action => {
	if (!isRecord(value)) {
		return false;
	}
	switch (value.type) {
		case "move":
			return isRecord(value.payload) && isDirection(value.payload.direction);
		case "wait":
		case "descend":
		case "ascend":
		case "search":
		case "save":
		case "quit":
			return true;
		case "use-item":
			return (
				isRecord(value.payload) &&
				isPositiveInteger(value.payload.itemId) &&
				(value.payload.targetItemId === undefined ||
					isPositiveInteger(value.payload.targetItemId)) &&
				(value.payload.direction === undefined ||
					isDirection(value.payload.direction))
			);
		case "drop-item":
			return isRecord(value.payload) && isPositiveInteger(value.payload.itemId);
		case "throw-item":
			return (
				isRecord(value.payload) &&
				isPositiveInteger(value.payload.itemId) &&
				isDirection(value.payload.direction)
			);
		case "name-item":
			return (
				isRecord(value.payload) &&
				isPositiveInteger(value.payload.itemId) &&
				isText(value.payload.nickname)
			);
		case "register-throw-shortcut":
			return isRecord(value.payload) && isPositiveInteger(value.payload.itemId);
		case "clear-throw-shortcut":
			return true;
		default:
			return false;
	}
};

/**
 * Checks that an untrusted value (a parsed replay file) is a well-formed
 * `Replay` and rebuilds it from known fields only. Same discipline as
 * validateGameState: a replay file is user-editable data on disk, so every
 * failure here is an expected outcome (Result), never a throw.
 */
export const validateReplay = (value: unknown): Result<Replay, string> => {
	if (!isRecord(value)) {
		return err("root");
	}
	const { width, height, seed } = value;
	if (!isPositiveInteger(width)) {
		return err("width");
	}
	if (!isPositiveInteger(height)) {
		return err("height");
	}
	if (!isFiniteNumber(seed)) {
		return err("seed");
	}
	const actions = value.actions;
	if (!Array.isArray(actions) || !actions.every(isAction)) {
		return err("actions");
	}

	return ok({ width, height, seed, actions: [...actions] });
};
