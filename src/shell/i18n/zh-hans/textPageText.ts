import {
	CATALOG_KEY,
	DISCOVERIES_KEY,
	LOG_KEY,
	MANUAL_KEY,
	QUIT_KEY,
} from "../../screens/screenTypes.ts";
import type { ManualSection } from "../../screens/textPages/manualPages.ts";

// The words of the text screens (textPages/) in Simplified Chinese: the
// manual's, the encyclopedia's and the license's titles and key hints, and
// the manual's own text — key operations only.

export const MANUAL_TITLE = "操作说明";
export const CATALOG_TITLE = "图鉴";
export const LICENSE_TITLE = "许可证";
export const MANUAL_FOOTER = `←→（h l）翻页 / Esc或${MANUAL_KEY}关闭`;
export const LICENSE_FOOTER = "←→（h l）翻页 / Esc关闭";
export const CATALOG_FOOTER = `←→（h l）翻页 / ↑↓（j k）切换种类 / Esc返回封面 / ${CATALOG_KEY}关闭`;
export const CATALOG_COVER_FOOTER = `↑↓（j k）选择 Enter / Esc或${CATALOG_KEY}关闭`;

/** An encyclopedia page's title: the encyclopedia's own, then the section's. */
export const formatCatalogPageTitle = (sectionTitle: string): string =>
	`${CATALOG_TITLE}：${sectionTitle}`;

/** How many entries a section has, on its cover line (e.g. "26种"). */
export const formatEntryCount = (count: number): string =>
	`${String(count).padStart(2)}种`;

export const MANUAL_SECTIONS: readonly ManualSection[] = [
	{
		title: "地图",
		rows: [
			["移动、攻击", "←↑↓→ / h j k l / 小键盘"],
			["斜向移动", "y u b n / 小键盘 7 9 1 3"],
			["等待", ". / 空格（按住可连续休息，看见敌人时一次一回合）"],
			["搜索", "s（周围8格中隐藏的陷阱、暗门、暗道）"],
			[
				"奔跑",
				"Shift + h j k l / y u b n / Shift + 方向键或小键盘（在拐角、岔路、物品和敌人前停下）",
			],
			["下楼梯", ">（Shift + .）"],
			["上楼梯", "<（Shift + ,），需要护符"],
			["走上楼梯时", "←→选择是否下楼，Enter确定（Esc不下楼）"],
		],
	},
	{
		title: "背包",
		rows: [
			["打开、关闭", "i"],
			["移动光标", "↑↓ / j k / 小键盘 8 2（←→切换左右列）"],
			["确定", "Enter（物品 → 使用、投掷、丢弃、命名）"],
			["命名", "命名（未鉴定的药水、卷轴、戒指、魔杖；留空则删除）"],
			["魔杖、投掷的方向", "选择后按方向键"],
			["按t投掷", "把武器设为t键后，在地图上按t即可选择方向投掷"],
			["返回、关闭", "Esc"],
		],
	},
	{
		title: "其他",
		rows: [
			["操作说明", `${MANUAL_KEY}（本画面）`],
			["图鉴", `${CATALOG_KEY}（敌人、物品、陷阱）`],
			["查看日志", `${LOG_KEY}（Shift + m，最近20条）`],
			["已发现的物品", `${DISCOVERIES_KEY}（Shift + d，已鉴定和已命名的物品）`],
			["保存并中断", "S（下次启动时从「继续」接着玩）"],
			["放弃", `${QUIT_KEY}（会确认，不会保存）`],
		],
	},
];

export const MANUAL_NOTE = "请在半角输入模式下游玩。";
