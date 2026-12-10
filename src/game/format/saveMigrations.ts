import { err, ok, type Result } from "../../result.ts";
import { isRecord } from "./primitives.ts";

// Conversions from older save formats into the current one, for the promise
// that a save from 1.0.0 on still loads after an update (decided
// 2026-12-09). Each turns one format's `state` into the next format's,
// before validateGameState checks it; parseSaveFileContent runs them in a
// chain from the file's format up to SAVE_FORMAT_VERSION.

/** The events format 105 no longer has, which original Rogue never words: do_zap()'s for these wands, killed()'s for a leprechaun's gold. */
const UNWORDED_EVENT_TYPES: readonly string[] = [
	"enemy-slowed",
	"enemy-slowed-removed",
	"enemy-hasted",
	"enemy-unslowed",
	"enemy-polymorphed",
	"enemy-pulled",
	"enemy-teleported",
	/* not a wand's, but gone in 105 too: a thief's gold falls on the floor, said nothing of */
	"enemy-gold-drop",
];

/** One format-104 log entry as format 105 has it — none, when 105 says nothing of it. */
const toFormat105Events = (event: unknown): readonly unknown[] => {
	if (!isRecord(event) || !isRecord(event.payload)) {
		return [event];
	}
	const type = event.type;
	if (typeof type === "string" && UNWORDED_EVENT_TYPES.includes(type)) {
		return [];
	}
	switch (type) {
		case "monster-created":
			return event.payload.target === undefined
				? [{ type: "monster-creation-failed", payload: {} }]
				: [];
		case "player-held":
			return [{ type: "player-held", payload: {} }];
		case "player-gazed":
			return [{ ...event, payload: { ...event.payload, by: "medusa" } }];
		case "enemy-held":
			return [{ type: "monsters-held", payload: { count: 1 } }];
		default:
			return [event];
	}
};

/** One hold monster scroll's per-monster entries, side by side in the log, as the single line format 105 gives them. */
const mergeHeldRuns = (events: readonly unknown[]): readonly unknown[] =>
	events.reduce<unknown[]>((merged, event) => {
		const previous = merged.at(-1);
		if (
			isRecord(event) &&
			event.type === "monsters-held" &&
			isRecord(previous) &&
			previous.type === "monsters-held" &&
			isRecord(previous.payload) &&
			typeof previous.payload.count === "number"
		) {
			merged[merged.length - 1] = {
				type: "monsters-held",
				payload: { count: previous.payload.count + 1 },
			};
			return merged;
		}
		merged.push(event);
		return merged;
	}, []);

/**
 * Format 104 → 105 (2026-12-10, log wording brought to original Rogue's):
 * the wand events do_zap() never words are gone, as is a thief's gold
 * drop (its gold falls on the floor now) and the create
 * monster scroll's "a monster appears"; the hold monster scroll's line
 * names no one and counts them; the flytrap's hold names no one; the
 * medusa's gaze names the gazer (format 104 only ever logged it seen).
 */
const migrateFormat104 = (state: unknown): unknown => {
	if (!isRecord(state) || !Array.isArray(state.events)) {
		return state;
	}
	const events: readonly unknown[] = state.events;
	return {
		...state,
		events: mergeHeldRuns(events.flatMap(toFormat105Events)),
	};
};

/**
 * Format 105 → 106 (2026-12-11, original Rogue's `c`): the player's
 * nicknames for unidentified kinds are new, and a run saved before them has
 * none.
 */
const migrateFormat105 = (state: unknown): unknown =>
	isRecord(state) ? { ...state, itemNicknames: [] } : state;

/** Each older format's conversion into the next, keyed by the format it reads. */
const MIGRATIONS: Readonly<Record<number, (state: unknown) => unknown>> = {
	104: migrateFormat104,
	105: migrateFormat105,
};

/**
 * `state` of save format `version` converted up to `currentVersion` —
 * an error when there is no chain of conversions from it (a format before
 * 1.0.0, a newer one, or not a format at all).
 */
export const migrateSaveState = (
	state: unknown,
	version: unknown,
	currentVersion: number,
): Result<unknown, "no-conversion"> => {
	if (
		typeof version !== "number" ||
		!Number.isInteger(version) ||
		version > currentVersion
	) {
		return err("no-conversion");
	}
	let migrated = state;
	for (let from = version; from < currentVersion; from++) {
		const migrate = MIGRATIONS[from];
		if (migrate === undefined) {
			return err("no-conversion");
		}
		migrated = migrate(migrated);
	}
	return ok(migrated);
};
