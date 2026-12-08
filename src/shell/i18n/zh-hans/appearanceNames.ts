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
// Simplified Chinese. The scroll syllables stay in the original letters:
// nonsense in any language.

// biome-ignore format: one list entry per original entry
const POTION_COLORS: readonly string[] = [
	"琥珀色", "海蓝色", "黑色", "蓝色", "棕色", "透明", "深红色", "青色", "米黄色",
	"金色", "绿色", "灰色", "品红色", "橙色", "粉色", "格子花纹", "紫色", "红色", "银色",
	"黄褐色", "橘色", "黄玉色", "绿松石色", "朱红色", "紫罗兰色", "白色", "黄色",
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
	"玛瑙", "变石", "紫水晶", "红玉髓", "钻石", "祖母绿",
	"锗", "花岗岩", "石榴石", "翡翠", "氪石", "青金石",
	"月光石", "黑曜石", "缟玛瑙", "蛋白石", "珍珠", "橄榄石", "红宝石",
	"蓝宝石", "锑钽矿", "虎眼石", "黄玉", "绿松石",
	"塔菲石", "锆石",
];

/** The woods (a staff), then the metals (a wand) — one index space, see WAND_WOOD_COUNT. */
// biome-ignore format: one list entry per original entry
const WAND_MATERIALS: readonly string[] = [
	"鳄梨木", "轻木", "竹", "榕木", "桦木", "雪松", "樱桃木", "朱砂",
	"柏木", "山茱萸木", "浮木", "乌木", "榆木", "桉木", "落叶木", "铁杉", "冬青木",
	"铁木", "石栗木", "桃花心木", "熊果木", "枫木", "橡木", "柿木", "山核桃木",
	"松木", "杨木", "红杉", "紫檀", "云杉", "柚木", "胡桃木", "斑马木",
	"铝", "铍", "骨", "黄铜", "青铜", "铜", "琥珀金", "金",
	"铁", "铅", "镁", "水银", "镍", "白镴", "铂", "钢",
	"银", "硅", "锡", "钛", "钨", "锌",
];

const isOf = <Kind extends ItemKind>(
	kinds: readonly Kind[],
	kind: ItemKind,
): kind is Kind => kinds.some((candidate) => candidate === kind);

/** How an unidentified `kind` looks this run — "琥珀色药水", "写着「zim blu」的卷轴", "红宝石戒指", "橡木魔杖" — or undefined for a kind always known. */
export const formatAppearanceName = (
	kind: ItemKind,
	appearances: ItemAppearances,
): string | undefined => {
	if (isOf<PotionKind>(POTION_KIND_VALUES, kind)) {
		return `${POTION_COLORS[appearances.potionColors[kind]] ?? "?"}药水`;
	}
	if (isOf<ScrollKind>(SCROLL_KIND_VALUES, kind)) {
		const title = appearances.scrollTitles[kind]
			.map((word) => word.map((syllable) => SYLLABLES[syllable] ?? "").join(""))
			.join(" ");
		return `写着「${title}」的卷轴`;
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
		return "未鉴定的药水";
	}
	if (RING_KIND_VALUES.some((ringKind) => ringKind === kind)) {
		return "戒指";
	}
	return SCROLL_KIND_VALUES.some((scrollKind) => scrollKind === kind)
		? "卷轴"
		: "魔杖";
};
