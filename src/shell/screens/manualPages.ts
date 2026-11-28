import {
	BLANK_PAGE_LINE,
	calculateTextWidth,
	PAGE_BODY_LINES,
	type PageLine,
	paginateBlocks,
} from "./pagination.js";
import { CATALOG_KEY, MANUAL_KEY, QUIT_KEY } from "./screen.js";

// The 操作方法 screen's text: key operations only (本人, 2026-11-28 — no
// how-to-play). Mirrors the browser page's manual table (demo/index.html),
// plus the CLI-only keys. Bindings themselves live in game/keymap.ts and
// game/inventoryKeymap.ts; this is their wording.

interface ManualSection {
	readonly title: string;
	readonly rows: readonly (readonly [label: string, keys: string])[];
}

const MANUAL_SECTIONS: readonly ManualSection[] = [
	{
		title: "マップ",
		rows: [
			["移動・攻撃", "←↑↓→ / h j k l / テンキー"],
			["斜め移動", "y u b n / テンキーの 7 9 1 3"],
			["待機", ". / スペース"],
			["探す", "s(周り8マスの隠れた罠・隠し扉・隠し通路)"],
			["階段を下りる", ">(Shift + .)"],
			["階段を上る", "<(Shift + ,)。魔除けが必要"],
		],
	},
	{
		title: "持ち物",
		rows: [
			["開く", "i"],
			["選ぶ", "a〜z(表示された文字)"],
			["使う・装備する", "u(杖はこのあと方向キー)"],
			["投げる", "t → 方向キー(装備していない武器)"],
			["捨てる", "d"],
			["やめる・閉じる", "Esc"],
		],
	},
	{
		title: "そのほか",
		rows: [
			["操作方法", `${MANUAL_KEY}(この画面)`],
			["図鑑", `${CATALOG_KEY}(敵・アイテム・罠)`],
			["セーブして中断", "S(次に起動したとき「つづきから」で再開)"],
			["やめる", `${QUIT_KEY}(確認あり。セーブはされない)`],
		],
	},
];

const MANUAL_NOTE = "半角入力モードで遊んでください。";

const LABEL_COLUMN_WIDTH =
	Math.max(
		...MANUAL_SECTIONS.flatMap(({ rows }) =>
			rows.map(([label]) => calculateTextWidth(label)),
		),
	) + 2;

const formatRow = (label: string, keys: string): string =>
	`  ${label}${" ".repeat(LABEL_COLUMN_WIDTH - calculateTextWidth(label))}${keys}`;

/** The manual's pages: one block per section, the note on its own at the end. */
export const buildManualPages = (): readonly (readonly PageLine[])[] =>
	paginateBlocks(
		[
			...MANUAL_SECTIONS.map(({ title, rows }): readonly PageLine[] => [
				{ text: title, tone: "heading" },
				...rows.map(
					([label, keys]): PageLine => ({
						text: formatRow(label, keys),
						tone: "body",
					}),
				),
			]),
			[{ text: MANUAL_NOTE, tone: "note" }],
		],
		PAGE_BODY_LINES,
		BLANK_PAGE_LINE,
	);
