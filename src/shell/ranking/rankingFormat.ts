import {
	isDeathCause,
	isNonNegativeInteger,
	isOneOf,
	isPositiveInteger,
	isRecord,
} from "../../game/format/primitives.js";
import { err, ok, type Result } from "../../result.js";
import { RANKING_SIZE, type RankingEntry, type RunOutcome } from "./ranking.js";

// The ranking as text, the same for the CLI's file and the browser's
// localStorage: a versioned JSON list. Like a save, it is user-editable
// data, so reading it back is checked and a bad one is an expected failure.

/** Bump on any breaking change to RankingEntry's shape. */
export const RANKING_FORMAT_VERSION = 1;

const RUN_OUTCOMES: readonly RunOutcome[] = [
	"killed",
	"killed-with-amulet",
	"quit",
	"won",
];

export const buildRankingContent = (ranking: readonly RankingEntry[]): string =>
	JSON.stringify({ formatVersion: RANKING_FORMAT_VERSION, entries: ranking });

const parseEntry = (value: unknown): RankingEntry | undefined => {
	if (
		!isRecord(value) ||
		!isPositiveInteger(value.score) ||
		typeof value.playerName !== "string" ||
		!isOneOf(RUN_OUTCOMES, value.outcome) ||
		!isPositiveInteger(value.floor) ||
		!(value.deathCause === undefined || isDeathCause(value.deathCause)) ||
		!isNonNegativeInteger(value.endedAt)
	) {
		return undefined;
	}
	return {
		score: value.score,
		playerName: value.playerName,
		outcome: value.outcome,
		floor: value.floor,
		deathCause: value.deathCause,
		endedAt: value.endedAt,
	};
};

/** The inverse of buildRankingContent — an error for anything it would not have written. */
export const parseRankingContent = (
	content: string,
): Result<readonly RankingEntry[], "malformed"> => {
	let parsed: unknown;
	try {
		parsed = JSON.parse(content);
	} catch {
		return err("malformed");
	}
	if (
		!isRecord(parsed) ||
		parsed.formatVersion !== RANKING_FORMAT_VERSION ||
		!Array.isArray(parsed.entries) ||
		parsed.entries.length > RANKING_SIZE
	) {
		return err("malformed");
	}
	const entries = parsed.entries.map(parseEntry);
	return entries.every((entry) => entry !== undefined)
		? ok(entries)
		: err("malformed");
};
