import { describe, expect, it } from "vitest";
import {
	ENEMY_KIND_VALUES,
	IDENTIFIABLE_ITEM_KINDS,
	ITEM_KIND_VALUES,
	type ItemKind,
	RING_KIND_VALUES,
	WAND_KIND_VALUES,
} from "../../game/events.ts";
import { rollItemAppearances } from "../../game/items/appearances.ts";
import { toRng, toRngState } from "../../rng.ts";
import type { RankingEntry } from "../ranking/ranking.ts";
import { formatRankingLine } from "../ranking/rankingText.ts";
import {
	buildTombstoneRows,
	TOMBSTONE_COLUMNS,
} from "../screens/gameEnd/tombstone.ts";
import { calculateTextWidth } from "../screens/textPages/pagination.ts";
import { LANGUAGES } from "./language.ts";
import { WORDINGS } from "./wording.ts";

// Every language's words have to fit the places drawn at a fixed width —
// the tombstone, the ranking line, an inventory row — not just Japanese's.

const DEATH_CAUSES = [
	...ENEMY_KIND_VALUES,
	"hunger",
	"trap",
	"hypothermia",
	"bolt",
] as const;

const entryKilledBy = (
	deathCause: (typeof DEATH_CAUSES)[number],
): RankingEntry => ({
	score: 99999,
	playerName: "ＷＷＷＷＷＷＷＷ",
	outcome: "killed-with-amulet",
	floor: 26,
	deathCause,
	endedAt: 1,
});

/** The page the ranking is drawn on: the map's width in columns. */
const PAGE_COLUMNS = 160;
/** An inventory row's room: half the page, less the border and the cursor mark. */
const INVENTORY_ROW_COLUMNS = PAGE_COLUMNS / 2 - 4;

const appearances = rollItemAppearances(toRng(toRngState(3)));

const isOf = (kinds: readonly ItemKind[], kind: ItemKind): boolean =>
	kinds.includes(kind);

describe.each(LANGUAGES)("the %s words", (language) => {
	const wording = WORDINGS[language];

	it("keep every tombstone row the stone's width, whatever killed the player", () => {
		for (const cause of DEATH_CAUSES) {
			const rows = buildTombstoneRows(
				{
					playerName: "ＷＷＷＷＷＷＷＷ",
					gold: 99999,
					epitaph: wording.gameEndText.formatRunEnd(entryKilledBy(cause)),
					year: 2026,
				},
				"standard",
				wording,
			);
			for (const row of rows.slice(2)) {
				expect(calculateTextWidth(row), `${cause}: ${row}`).toBe(
					TOMBSTONE_COLUMNS,
				);
			}
		}
	});

	it("fit a ranking line on the page, whatever killed the player", () => {
		for (const cause of DEATH_CAUSES) {
			const line = formatRankingLine(entryKilledBy(cause), 9, wording);
			expect(calculateTextWidth(line), line).toBeLessThanOrEqual(PAGE_COLUMNS);
		}
	});

	it("fit every item's name, known or not, in an inventory row — with room for the numbers on the kinds that show them", () => {
		for (const kind of ITEM_KIND_VALUES) {
			/* a ring's bonus, a wand's charges, an equipped weapon's "hit +3, damage +3, cursed" */
			const numbersRoom =
				isOf(RING_KIND_VALUES, kind) ||
				isOf(WAND_KIND_VALUES, kind) ||
				kind === "weapon" ||
				kind === "armor"
					? 30
					: 0;
			for (const known of [[], IDENTIFIABLE_ITEM_KINDS]) {
				const name = wording.gameNames.formatItemDisplayName(
					kind,
					known,
					undefined,
					appearances,
				);
				expect(
					calculateTextWidth(name) + numbersRoom,
					name,
				).toBeLessThanOrEqual(INVENTORY_ROW_COLUMNS);
			}
		}
	});
});
