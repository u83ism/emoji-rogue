import {
	CATALOG_KEY,
	DISCOVERIES_KEY,
	LOG_KEY,
	MANUAL_KEY,
	QUIT_KEY,
} from "../../screens/screenTypes.ts";
import type { ManualSection } from "../../screens/textPages/manualPages.ts";

// The words of the text screens (textPages/): the manual's, the 図鑑's and
// the license's titles and key hints, and the manual's own text — key
// operations only (本人, 2026-11-28 — no how-to-play). Bindings themselves
// live in game/keymap.ts and game/inventoryKeymap.ts; this is their wording.

export const MANUAL_TITLE = "操作方法";
export const CATALOG_TITLE = "図鑑";
export const LICENSE_TITLE = "ライセンス";
export const MANUAL_FOOTER = `←→(h l)でページ / Escか${MANUAL_KEY}で閉じる`;
export const LICENSE_FOOTER = "←→(h l)でページ / Escで閉じる";
export const CATALOG_FOOTER = `←→(h l)でページ / ↑↓(j k)で種類 / Escで表紙 / ${CATALOG_KEY}で閉じる`;
export const CATALOG_COVER_FOOTER = `↑↓(j k)で選んで Enter / Escか${CATALOG_KEY}で閉じる`;

/** A 図鑑 page's title: the 図鑑's own, then the section's. */
export const formatCatalogPageTitle = (sectionTitle: string): string =>
	`${CATALOG_TITLE}: ${sectionTitle}`;

/** How many entries a 図鑑 section has, on its cover line (e.g. "26種"). */
export const formatEntryCount = (count: number): string =>
	`${String(count).padStart(2)}種`;

export const MANUAL_SECTIONS: readonly ManualSection[] = [
	{
		title: "マップ",
		rows: [
			["移動・攻撃", "←↑↓→ / h j k l / テンキー"],
			["斜め移動", "y u b n / テンキーの 7 9 1 3"],
			[
				"待機",
				". / スペース(押しっぱなしで続けて休む。敵が見えている間は1回ずつ)",
			],
			["探す", "s(周り8マスの隠れた罠・隠し扉・隠し通路)"],
			[
				"走る",
				"Shift + h j k l / y u b n / Shift + 矢印キー・テンキー(曲がり角・分かれ道・物・敵の手前で止まる)",
			],
			["階段を下りる", ">(Shift + .)"],
			["階段を上る", "<(Shift + ,)。魔除けが必要"],
			["階段に乗ったとき", "←→で下りる・下りないを選んでEnter(Escでやめる)"],
		],
	},
	{
		title: "持ち物",
		rows: [
			["開く・閉じる", "i"],
			["カーソルを動かす", "↑↓ / j k / テンキーの 8 2(←→で左右の列)"],
			["決める", "Enter(持ち物 → つかう・なげる・すてる・なまえをつける)"],
			[
				"呼び名を付ける",
				"なまえをつける(正体の分からない薬・巻物・指輪・杖に。空にすると外す)",
			],
			["杖・投げる方向", "選んだあと方向キー"],
			[
				"tで投げる",
				"武器を「tに登録する」と、地図でtを押すだけで向きを選んで投げられる",
			],
			["戻る・閉じる", "Esc"],
		],
	},
	{
		title: "そのほか",
		rows: [
			["操作方法", `${MANUAL_KEY}(この画面)`],
			["図鑑", `${CATALOG_KEY}(敵・アイテム・罠)`],
			["ログを見返す", `${LOG_KEY}(Shift + m。直近20件)`],
			["発見の一覧", `${DISCOVERIES_KEY}(Shift + d。正体の分かった物と呼び名)`],
			["セーブして中断", "S(次に起動したとき「つづきから」で再開)"],
			["やめる", `${QUIT_KEY}(確認あり。セーブはされない)`],
		],
	},
];

export const MANUAL_NOTE = "半角入力モードで遊んでください。";
