import { ENEMY_GLYPHS } from "../../game/emoji/enemyGlyphs.ts";
import { TRAP_CELL } from "../../game/emoji/glyphs.ts";
import type { DeathCause, EnemyKind } from "../../game/events.ts";
import type { RankingEntry } from "./ranking.ts";

// The ranking's emoji: a medal for the top three, and a mark for how each
// run ended — the enemy that ended it, drawn as on the map. Every one is
// two columns wide, as calculateTextWidth counts it.

const RANK_MEDALS: readonly string[] = ["🥇", "🥈", "🥉"];

const NON_ENEMY_DEATH_GLYPHS: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "🦴",
	trap: TRAP_CELL.glyph,
	hypothermia: "🥶",
	bolt: "⚡",
};

/** A death of unknown cause. */
const UNKNOWN_DEATH_GLYPH = "💀";

const isNonEnemyDeathCause = (
	cause: DeathCause,
): cause is Exclude<DeathCause, EnemyKind> =>
	Object.hasOwn(NON_ENEMY_DEATH_GLYPHS, cause);

const toDeathGlyph = (cause: DeathCause | undefined): string => {
	if (cause === undefined) {
		return UNKNOWN_DEATH_GLYPH;
	}
	return isNonEnemyDeathCause(cause)
		? NON_ENEMY_DEATH_GLYPHS[cause]
		: ENEMY_GLYPHS[cause].glyph;
};

/** The place shown in the rank column: a medal for the top three, else the number. */
export const formatRankMark = (rank: number): string =>
	RANK_MEDALS[rank] ?? String(rank + 1);

/** The mark ahead of how a run ended: what killed the player, or the way out. */
export const toRunEndGlyph = (entry: RankingEntry): string => {
	switch (entry.outcome) {
		case "killed":
		case "killed-with-amulet":
			return toDeathGlyph(entry.deathCause);
		case "quit":
			return "🏃";
		case "won":
			return "🏆";
	}
};
