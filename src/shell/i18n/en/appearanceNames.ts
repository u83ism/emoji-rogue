import {
	type ItemKind,
	POTION_KIND_VALUES,
	POTION_KINDS,
	type PotionKind,
	RING_KIND_VALUES,
	type RingKind,
	SCROLL_KIND_VALUES,
	type ScrollKind,
	WAND_KIND_VALUES,
	type WandKind,
} from "../../../game/events.ts";
import {
	type ItemAppearances,
	WAND_WOOD_COUNT,
} from "../../../game/items/appearances.ts";

// The words behind a run's appearances (game/appearances.ts keeps only
// indices) — original Rogue 5.4's init.c lists as they are, in their order.

// biome-ignore format: one list entry per original entry
const POTION_COLORS: readonly string[] = [
	"amber", "aquamarine", "black", "blue", "brown", "clear", "crimson", "cyan", "ecru",
	"gold", "green", "grey", "magenta", "orange", "pink", "plaid", "purple", "red", "silver",
	"tan", "tangerine", "topaz", "turquoise", "vermilion", "violet", "white", "yellow",
];

// biome-ignore format: one list entry per original entry
/** Original Rogue's sylls[] (a run's scroll titles are indices into it). */
const SYLLABLES: readonly string[] = [
	"a", "ab", "ag", "aks", "ala", "an", "app", "arg", "arze", "ash",
	"bek", "bie", "bit", "bjor", "blu", "bot", "bu", "byt", "comp", "con",
	"cos", "cre", "dalf", "dan", "den", "do", "e", "eep", "el", "eng",
	"er", "ere", "erk", "esh", "evs", "fa", "fid", "fri", "fu", "gan",
	"gar", "glen", "gop", "gre", "ha", "hyd", "i", "ing", "ip", "ish",
	"it", "ite", "iv", "jo", "kho", "kli", "klis", "la", "lech", "mar",
	"me", "mi", "mic", "mik", "mon", "mung", "mur", "nej", "nelg", "nep",
	"ner", "nes", "nes", "nih", "nin", "o", "od", "ood", "org", "orn",
	"ox", "oxy", "pay", "ple", "plu", "po", "pot", "prok", "re", "rea",
	"rhov", "ri", "ro", "rog", "rok", "rol", "sa", "san", "sat", "sef",
	"seh", "shu", "ski", "sna", "sne", "snik", "sno", "so", "sol", "sri",
	"sta", "sun", "ta", "tab", "tem", "ther", "ti", "tox", "trol", "tue",
	"turs", "u", "ulk", "um", "un", "uni", "ur", "val", "viv", "vly",
	"vom", "wah", "wed", "werg", "wex", "whon", "wun", "xo", "y", "yot",
	"yu", "zant", "zeb", "zim", "zok", "zon", "zum",
];

// biome-ignore format: one list entry per original entry
const RING_STONES: readonly string[] = [
	"agate", "alexandrite", "amethyst", "carnelian", "diamond", "emerald",
	"germanium", "granite", "garnet", "jade", "kryptonite", "lapis lazuli",
	"moonstone", "obsidian", "onyx", "opal", "pearl", "peridot", "ruby",
	"sapphire", "stibiotantalite", "tiger eye", "topaz", "turquoise",
	"taaffeite", "zircon",
];

/** The woods (a staff), then the metals (a wand) — one index space, see WAND_WOOD_COUNT. */
// biome-ignore format: one list entry per original entry
const WAND_MATERIALS: readonly string[] = [
	"avocado wood", "balsa", "bamboo", "banyan", "birch", "cedar", "cherry", "cinnabar",
	"cypress", "dogwood", "driftwood", "ebony", "elm", "eucalyptus", "fall", "hemlock", "holly",
	"ironwood", "kukui wood", "mahogany", "manzanita", "maple", "oaken", "persimmon wood", "pecan",
	"pine", "poplar", "redwood", "rosewood", "spruce", "teak", "walnut", "zebrawood",
	"aluminum", "beryllium", "bone", "brass", "bronze", "copper", "electrum", "gold",
	"iron", "lead", "magnesium", "mercury", "nickel", "pewter", "platinum", "steel",
	"silver", "silicon", "tin", "titanium", "tungsten", "zinc",
];

const isOf = <Kind extends ItemKind>(
	kinds: readonly Kind[],
	kind: ItemKind,
): kind is Kind => kinds.some((candidate) => candidate === kind);

/**
 * How an unidentified `kind` looks this run, as inv_name() writes it —
 * "amber potion", "scroll titled 'zim blu'", "ruby ring", "oaken staff" /
 * "brass wand" — or undefined for a kind that is always known.
 */
export const formatAppearanceName = (
	kind: ItemKind,
	appearances: ItemAppearances,
): string | undefined => {
	if (isOf<PotionKind>(POTION_KIND_VALUES, kind)) {
		return `${POTION_COLORS[appearances.potionColors[kind]] ?? "?"} potion`;
	}
	if (isOf<ScrollKind>(SCROLL_KIND_VALUES, kind)) {
		const title = appearances.scrollTitles[kind]
			.map((word) => word.map((syllable) => SYLLABLES[syllable] ?? "").join(""))
			.join(" ");
		return `scroll titled '${title}'`;
	}
	if (isOf<RingKind>(RING_KIND_VALUES, kind)) {
		return `${RING_STONES[appearances.ringStones[kind]] ?? "?"} ring`;
	}
	if (isOf<WandKind>(WAND_KIND_VALUES, kind)) {
		const material = appearances.wandMaterials[kind];
		return `${WAND_MATERIALS[material] ?? "?"} ${material < WAND_WOOD_COUNT ? "staff" : "wand"}`;
	}
	return undefined;
};

/**
 * What an IDENTIFIABLE_ITEM_KINDS kind looks like until identified this run:
 * its appearance when the run's appearances are given, otherwise a shared
 * generic name — the catalog, which describes every run, uses that.
 */
export const formatUnidentifiedName = (
	kind: ItemKind,
	appearances: ItemAppearances | undefined,
): string => {
	const looks =
		appearances === undefined
			? undefined
			: formatAppearanceName(kind, appearances);
	if (looks !== undefined) {
		return looks;
	}
	if (POTION_KINDS.includes(kind)) {
		return "unknown potion";
	}
	if (RING_KIND_VALUES.some((ringKind) => ringKind === kind)) {
		return "ring";
	}
	return SCROLL_KIND_VALUES.some((scrollKind) => scrollKind === kind)
		? "scroll"
		: "wand";
};
