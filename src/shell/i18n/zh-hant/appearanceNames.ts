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
import type { ItemAppearances } from "../../../game/items/appearances.ts";

// The words behind a run's appearances (game/appearances.ts keeps only
// indices) — original Rogue 5.4's init.c lists, in their order, in
// Traditional Chinese. The scroll syllables stay in the original letters:
// nonsense in any language.

// biome-ignore format: one list entry per original entry
const POTION_COLORS: readonly string[] = [
	"琥珀色", "海藍色", "黑色", "藍色", "棕色", "透明", "深紅色", "青色", "米黃色",
	"金色", "綠色", "灰色", "洋紅色", "橙色", "粉紅色", "格子花紋", "紫色", "紅色", "銀色",
	"黃褐色", "橘色", "黃玉色", "綠松石色", "朱紅色", "紫羅蘭色", "白色", "黃色",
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
	"瑪瑙", "變石", "紫水晶", "紅玉髓", "鑽石", "祖母綠",
	"鍺", "花崗岩", "石榴石", "翡翠", "氪石", "青金石",
	"月光石", "黑曜石", "縞瑪瑙", "蛋白石", "珍珠", "橄欖石", "紅寶石",
	"藍寶石", "銻鉭礦", "虎眼石", "黃玉", "綠松石",
	"塔菲石", "鋯石",
];

/** The woods (a staff), then the metals (a wand) — one index space, see WAND_WOOD_COUNT. */
// biome-ignore format: one list entry per original entry
const WAND_MATERIALS: readonly string[] = [
	"酪梨木", "輕木", "竹", "榕木", "樺木", "雪松", "櫻桃木", "朱砂",
	"柏木", "山茱萸木", "浮木", "烏木", "榆木", "桉木", "落葉木", "鐵杉", "冬青木",
	"鐵木", "石栗木", "桃花心木", "熊果木", "楓木", "橡木", "柿木", "山核桃木",
	"松木", "楊木", "紅杉", "紫檀", "雲杉", "柚木", "胡桃木", "斑馬木",
	"鋁", "鈹", "骨", "黃銅", "青銅", "銅", "琥珀金", "金",
	"鐵", "鉛", "鎂", "水銀", "鎳", "白鑞", "鉑", "鋼",
	"銀", "矽", "錫", "鈦", "鎢", "鋅",
];

const isOf = <Kind extends ItemKind>(
	kinds: readonly Kind[],
	kind: ItemKind,
): kind is Kind => kinds.some((candidate) => candidate === kind);

/** How an unidentified `kind` looks this run — "琥珀色藥水", "寫著「zim blu」的捲軸", "紅寶石戒指", "橡木魔杖" — or undefined for a kind always known. */
export const formatAppearanceName = (
	kind: ItemKind,
	appearances: ItemAppearances,
): string | undefined => {
	if (isOf<PotionKind>(POTION_KIND_VALUES, kind)) {
		return `${POTION_COLORS[appearances.potionColors[kind]] ?? "?"}藥水`;
	}
	if (isOf<ScrollKind>(SCROLL_KIND_VALUES, kind)) {
		const title = appearances.scrollTitles[kind]
			.map((word) => word.map((syllable) => SYLLABLES[syllable] ?? "").join(""))
			.join(" ");
		return `寫著「${title}」的捲軸`;
	}
	if (isOf<RingKind>(RING_KIND_VALUES, kind)) {
		return `${RING_STONES[appearances.ringStones[kind]] ?? "?"}戒指`;
	}
	if (isOf<WandKind>(WAND_KIND_VALUES, kind)) {
		/* a wood is the original's staff, a metal its wand — both 魔杖 here, as both are 杖 in Japanese */
		return `${WAND_MATERIALS[appearances.wandMaterials[kind]] ?? "?"}魔杖`;
	}
	return undefined;
};

/** What an IDENTIFIABLE_ITEM_KINDS kind looks like until identified: its look this run, or a generic name (the catalog's). */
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
		return "未鑑定的藥水";
	}
	if (RING_KIND_VALUES.some((ringKind) => ringKind === kind)) {
		return "戒指";
	}
	return SCROLL_KIND_VALUES.some((scrollKind) => scrollKind === kind)
		? "捲軸"
		: "魔杖";
};
