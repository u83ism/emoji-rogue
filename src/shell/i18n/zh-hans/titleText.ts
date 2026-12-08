import type { TitleMenuItem } from "../../screens/title/titleSteps.ts";

// The words of the screens before a run, in Simplified Chinese: the
// title's menu, the setup (setupScreen.tsx), and the note shown while the
// terminal is too small (terminalFit.tsx).

export const TITLE_MENU_LABELS: Readonly<Record<TitleMenuItem, string>> = {
	new: "新游戏",
	continue: "继续",
	manual: "操作说明",
	catalog: "图鉴",
	ranking: "排行榜",
	replay: "回放",
	language: "语言(Language)",
	license: "许可证",
	exit: "退出",
};

export const TITLE_HINT = "↑↓（j k）选择 Enter";

export const LANGUAGE_TITLE = "语言（Language）";
export const LANGUAGE_HINT = "↑↓（j k）选择 Enter / Esc返回";
/** Under the language list: who translated the languages other than Japanese. */
export const TRANSLATION_NOTICE = "日语以外的语言均由Claude翻译";

/** The name a run gets when the field is left blank. */
export const DEFAULT_PLAYER_NAME = "无名氏";

export const SETUP_TITLE = "冒险准备";
export const NAME_LABEL = "名字：  ";
export const SEED_LABEL = "种子：  ";
export const SEED_HINT = "输入数字（留空则随机）";
export const SEED_ERROR = "种子必须是1以上的数字";
export const SETUP_HINT = "↑↓或Tab切换项目 / Enter出发 / Esc返回";

/** Under the name field: where the name shows, and how long it may be in full-width characters. */
export const formatNameHint = (maxFullWidthCharacters: number): string =>
	`会显示在墓碑和排行榜上（最多${maxFullWidthCharacters}个汉字。留空则为「${DEFAULT_PLAYER_NAME}」）`;

/** Shown instead of the game while the terminal is smaller than the map needs. */
export const formatTerminalTooSmall = (
	size: { readonly columns: number; readonly rows: number },
	required: { readonly columns: number; readonly rows: number },
): string =>
	`终端太小了（当前${size.columns}列×${size.rows}行）。` +
	`要完整显示地图，需要${required.columns}列×${required.rows}行以上。` +
	"请把窗口放大，或缩小文字（Windows Terminal中按Ctrl+减号）。窗口够大后会自动继续显示。";
