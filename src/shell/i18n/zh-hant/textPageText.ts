import {
	CATALOG_KEY,
	DISCOVERIES_KEY,
	LOG_KEY,
	MANUAL_KEY,
	QUIT_KEY,
} from "../../screens/screenTypes.ts";
import type { ManualSection } from "../../screens/textPages/manualPages.ts";

// The words of the text screens (textPages/) in Traditional Chinese: the
// manual's, the encyclopedia's and the license's titles and key hints, and
// the manual's own text — key operations only.

export const MANUAL_TITLE = "操作說明";
export const CATALOG_TITLE = "圖鑑";
export const LICENSE_TITLE = "授權條款";
export const MANUAL_FOOTER = `←→（h l）翻頁 / Esc或${MANUAL_KEY}關閉`;
export const LICENSE_FOOTER = "←→（h l）翻頁 / Esc關閉";
export const CATALOG_FOOTER = `←→（h l）翻頁 / ↑↓（j k）切換種類 / Esc返回封面 / ${CATALOG_KEY}關閉`;
export const CATALOG_COVER_FOOTER = `↑↓（j k）選擇 Enter / Esc或${CATALOG_KEY}關閉`;

/** An encyclopedia page's title: the encyclopedia's own, then the section's. */
export const formatCatalogPageTitle = (sectionTitle: string): string =>
	`${CATALOG_TITLE}：${sectionTitle}`;

/** How many entries a section has, on its cover line (e.g. "26種"). */
export const formatEntryCount = (count: number): string =>
	`${String(count).padStart(2)}種`;

export const MANUAL_SECTIONS: readonly ManualSection[] = [
	{
		title: "地圖",
		rows: [
			["移動、攻擊", "←↑↓→ / h j k l / 數字鍵盤"],
			["斜向移動", "y u b n / 數字鍵盤 7 9 1 3"],
			["等待", ". / 空白鍵（按住可連續休息，看見敵人時一次一回合）"],
			["搜尋", "s（周圍8格中隱藏的陷阱、暗門、暗道）"],
			[
				"奔跑",
				"Shift + h j k l / y u b n / Shift + 方向鍵或數字鍵盤（在拐角、岔路、物品和敵人前停下）",
			],
			["下樓梯", ">（Shift + .）"],
			["上樓梯", "<（Shift + ,），需要護符"],
			["走上樓梯時", "←→選擇是否下樓，Enter確定（Esc不下樓）"],
		],
	},
	{
		title: "背包",
		rows: [
			["打開、關閉", "i"],
			["移動游標", "↑↓ / j k / 數字鍵盤 8 2（←→切換左右列）"],
			["確定", "Enter（物品 → 使用、投擲、丟棄、命名）"],
			["命名", "命名（未鑑定的藥水、捲軸、戒指、魔杖；留空則刪除）"],
			["魔杖、投擲的方向", "選擇後按方向鍵"],
			["按t投擲", "把武器設為t鍵後，在地圖上按t即可選擇方向投擲"],
			["返回、關閉", "Esc"],
		],
	},
	{
		title: "其他",
		rows: [
			["操作說明", `${MANUAL_KEY}（本畫面）`],
			["圖鑑", `${CATALOG_KEY}（敵人、物品、陷阱）`],
			["查看日誌", `${LOG_KEY}（Shift + m，最近20條）`],
			["已發現的物品", `${DISCOVERIES_KEY}（Shift + d，已鑑定和已命名的物品）`],
			["儲存並中斷", "S（下次啟動時從「繼續」接著玩）"],
			["放棄", `${QUIT_KEY}（會確認，不會儲存）`],
		],
	},
];

export const MANUAL_NOTE = "請在半形輸入模式下遊玩。";
