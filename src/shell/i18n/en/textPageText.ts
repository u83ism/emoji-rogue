import {
	CATALOG_KEY,
	DISCOVERIES_KEY,
	LOG_KEY,
	MANUAL_KEY,
	QUIT_KEY,
} from "../../screens/screenTypes.ts";
import type { ManualSection } from "../../screens/textPages/manualPages.ts";

// The words of the text screens (textPages/) in English: the manual's,
// the encyclopedia's and the license's titles and key hints, and the
// manual's own text — key operations only.

export const MANUAL_TITLE = "Controls";
export const CATALOG_TITLE = "Encyclopedia";
export const LICENSE_TITLE = "License";
export const MANUAL_FOOTER = `←→ (h l) for pages / Esc or ${MANUAL_KEY} to close`;
export const LICENSE_FOOTER = "←→ (h l) for pages / Esc to close";
export const CATALOG_FOOTER = `←→ (h l) for pages / ↑↓ (j k) for sections / Esc for the cover / ${CATALOG_KEY} to close`;
export const CATALOG_COVER_FOOTER = `↑↓ (j k) to choose, Enter / Esc or ${CATALOG_KEY} to close`;

/** An encyclopedia page's title: the encyclopedia's own, then the section's. */
export const formatCatalogPageTitle = (sectionTitle: string): string =>
	`${CATALOG_TITLE}: ${sectionTitle}`;

/** How many entries a section has, on its cover line (e.g. "26 kinds"). */
export const formatEntryCount = (count: number): string =>
	`${String(count).padStart(2)} kinds`;

export const MANUAL_SECTIONS: readonly ManualSection[] = [
	{
		title: "Map",
		rows: [
			["Move / attack", "←↑↓→ / h j k l / keypad"],
			["Move diagonally", "y u b n / keypad 7 9 1 3"],
			[
				"Rest",
				". / Space (hold to keep resting; one turn at a time while a monster is in sight)",
			],
			[
				"Search",
				"s (hidden traps, doors and passages in the 8 squares around)",
			],
			[
				"Run",
				"Shift + h j k l / y u b n / Shift + arrows or keypad (stops at turnings, forks, things and monsters)",
			],
			["Go down the stairs", "> (Shift + .)"],
			["Go up the stairs", "< (Shift + ,), with the Amulet"],
			[
				"On the stairs",
				"Walking onto them asks: ←→ to choose, Enter to take, Esc to stay",
			],
		],
	},
	{
		title: "Pack",
		rows: [
			["Open / close", "i"],
			["Move the cursor", "↑↓ / j k / keypad 8 2 (←→ for the other column)"],
			["Choose", "Enter (item → use, throw, drop, name)"],
			[
				"Name",
				"Name (an unidentified potion, scroll, ring or wand; blank removes it)",
			],
			["Aim a wand or a throw", "a direction key after choosing"],
			[
				"Throw with t",
				"Set a weapon on t, then press t on the map to choose a direction and throw it",
			],
			["Back / close", "Esc"],
		],
	},
	{
		title: "Other",
		rows: [
			["Controls", `${MANUAL_KEY} (this screen)`],
			["Encyclopedia", `${CATALOG_KEY} (monsters, items, traps)`],
			["Message history", `${LOG_KEY} (Shift + m, the last 20)`],
			[
				"Discoveries",
				`${DISCOVERIES_KEY} (Shift + d, what is identified and what is named)`,
			],
			["Save and stop", "S (pick it up with Continue next time)"],
			["Quit", `${QUIT_KEY} (asks first; the game is not saved)`],
		],
	},
];

export const MANUAL_NOTE =
	"Play with your input in half-width (direct input) mode.";
