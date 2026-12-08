import {
	type EnemyKind,
	type ItemKind,
	POTION_KIND_VALUES,
	RING_KIND_VALUES,
	SCROLL_KIND_VALUES,
	type TrapKind,
	WAND_KIND_VALUES,
} from "../../game/events.ts";
import type { SpawnInfo } from "./catalogData.ts";

// What one language supplies for the catalog (the in-game 図鑑,
// docs/catalog.md and web/catalog.html): its headings, paragraphs, column
// names and per-kind sentences. The numbers and the tables' rows are the
// same in every language and stay in catalog.ts / equipmentSection.ts;
// each language's i18n/<language>/catalog/catalogText.ts fills this in.

/** The item families the catalog groups its item table by. */
export type ItemCategory =
	| "potion"
	| "scroll"
	| "wand"
	| "ring"
	| "equipment"
	| "food";

/** The item table's order, family by family. */
export const ITEM_CATEGORY_ORDER: readonly ItemCategory[] = [
	"potion",
	"scroll",
	"wand",
	"ring",
	"equipment",
	"food",
];

const isOf = (kinds: readonly ItemKind[], kind: ItemKind): boolean =>
	kinds.includes(kind);

/** Which family `kind` belongs to. */
export const toItemCategory = (kind: ItemKind): ItemCategory => {
	if (isOf(POTION_KIND_VALUES, kind)) {
		return "potion";
	}
	if (isOf(SCROLL_KIND_VALUES, kind)) {
		return "scroll";
	}
	if (isOf(WAND_KIND_VALUES, kind)) {
		return "wand";
	}
	if (isOf(RING_KIND_VALUES, kind)) {
		return "ring";
	}
	return kind === "weapon" || kind === "armor" ? "equipment" : "food";
};

/** An item's catalog name (the real one, even where the game shows a generic name) and what it does. */
export interface ItemText {
	readonly catalogName: string;
	readonly effect: string;
}

/** A section's heading, its paragraphs, and its table's column names. */
export interface SectionText {
	readonly heading: string;
	readonly paragraphs: readonly string[];
	readonly columns: readonly string[];
}

export interface CatalogText {
	/** The web pages' own words: the catalog pages (catalogHtml.ts) and the game page's title (web/main.tsx). */
	readonly page: {
		readonly demoTitle: string;
		readonly title: string;
		readonly description: string;
		readonly siteName: string;
		readonly playLabel: string;
		readonly catalogLabel: string;
	};
	/** The document's first line, with its `#`, and the comment under it. */
	readonly documentTitle: string;
	readonly generatedNote: string;
	readonly formatSpawn: (spawn: SpawnInfo) => string;
	/** Where a monster appears: from `firstFloor`, up to `lastFloor` when it stops appearing. */
	readonly formatFloorRange: (
		firstFloor: number,
		lastFloor: number | undefined,
	) => string;
	readonly enemies: SectionText & {
		readonly behavior: Readonly<Record<EnemyKind, string>>;
	};
	readonly items: SectionText & {
		readonly categoryNames: Readonly<Record<ItemCategory, string>>;
		readonly entries: Readonly<Record<ItemKind, ItemText>>;
	};
	readonly weapons: SectionText & {
		/** A throw's dice, and for a missile the launcher it needs and the dice without it. */
		readonly formatHurl: (
			hurl: string,
			launcher: string | undefined,
			bare: string,
		) => string;
		readonly formatStack: (stackMin: number, stackMax: number) => string;
	};
	readonly armor: SectionText & {
		/** The note on an armor as good as an earlier one, which only sells for more, less or the same. */
		readonly formatTwinNote: (
			twinName: string,
			worthDifference: number,
		) => string;
	};
	readonly traps: SectionText & {
		readonly effects: Readonly<Record<TrapKind, string>>;
		/** How traps are placed — the same rule for every kind. */
		readonly spawnDescription: string;
	};
	/** How the in-game 図鑑 reads the document back (catalogEntries.ts). */
	readonly reading: {
		readonly glyphColumn: string;
		readonly nameColumn: string;
		/** Columns whose value is a sentence, shown as the entry's description. */
		readonly descriptionColumns: readonly string[];
		/** What a heading may end with that the section's title leaves off ("一覧"). */
		readonly sectionSuffixes: readonly string[];
	};
}

/** A section's heading, paragraphs and table header, each paragraph its own block. */
export const formatSectionHead = (section: SectionText): readonly string[] => [
	section.heading,
	"",
	...section.paragraphs.flatMap((paragraph) => [paragraph, ""]),
	`| ${section.columns.join(" | ")} |`,
	`|${section.columns.map(() => "---").join("|")}|`,
];
