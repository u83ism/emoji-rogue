import type { TitleMenuItem } from "../../screens/title/titleSteps.ts";

// The words of the screens before a run, in Traditional Chinese: the
// title's menu, the setup (setupScreen.tsx), and the note shown while the
// terminal is too small (terminalFit.tsx).

export const TITLE_MENU_LABELS: Readonly<Record<TitleMenuItem, string>> = {
	new: "新遊戲",
	continue: "繼續",
	manual: "操作說明",
	catalog: "圖鑑",
	ranking: "排行榜",
	replay: "重播",
	language: "語言(Language)",
	license: "授權條款",
	exit: "退出",
};

export const TITLE_HINT = "↑↓（j k）選擇 Enter";

export const LANGUAGE_TITLE = "語言（Language）";
export const LANGUAGE_HINT = "↑↓（j k）選擇 Enter / Esc返回";
/** Under the language list: who translated the languages other than Japanese. */
export const TRANSLATION_NOTICE = "日語以外的語言均由Claude翻譯";

/** The name a run gets when the field is left blank. */
export const DEFAULT_PLAYER_NAME = "無名氏";

export const SETUP_TITLE = "冒險準備";
export const NAME_LABEL = "名字：  ";
export const SEED_LABEL = "種子：  ";
export const SEED_HINT = "輸入數字（留空則隨機）";
export const SEED_ERROR = "種子必須是1以上的數字";
export const SETUP_HINT = "↑↓或Tab切換項目 / Enter出發 / Esc返回";

/** Under the name field: where the name shows, and how long it may be in full-width characters. */
export const formatNameHint = (maxFullWidthCharacters: number): string =>
	`會顯示在墓碑和排行榜上（最多${maxFullWidthCharacters}個漢字。留空則為「${DEFAULT_PLAYER_NAME}」）`;

/** Shown instead of the game while the terminal is smaller than the map needs. */
export const formatTerminalTooSmall = (
	size: { readonly columns: number; readonly rows: number },
	required: { readonly columns: number; readonly rows: number },
): string =>
	`終端機太小了（目前${size.columns}列×${size.rows}行）。` +
	`要完整顯示地圖，需要${required.columns}列×${required.rows}行以上。` +
	"請把視窗放大，或縮小文字（Windows Terminal中按Ctrl+減號）。視窗夠大後會自動繼續顯示。";
