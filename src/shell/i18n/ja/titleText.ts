import type { TitleMenuItem } from "../../screens/title/titleSteps.ts";

// The words of the screens before a run: the title's menu, 冒険の準備
// (setupScreen.tsx), and the note shown while the terminal is too small
// (terminalFit.tsx).

export const TITLE_MENU_LABELS: Readonly<Record<TitleMenuItem, string>> = {
	new: "はじめから",
	continue: "つづきから",
	manual: "操作方法",
	catalog: "図鑑",
	ranking: "ランキング",
	replay: "リプレイ",
	language: "言語(Language)",
	license: "ライセンス",
	exit: "やめる",
};

export const TITLE_HINT = "↑↓(j k)で選んで Enter";

export const LANGUAGE_TITLE = "言語(Language)";
export const LANGUAGE_HINT = "↑↓(j k)で選んで Enter / Escで戻る";
/** Under the language list: who translated the other languages (本人, 2026-12-05). */
export const TRANSLATION_NOTICE = "日本語以外はClaudeを利用して翻訳しています";

/** The name a run gets when the field is left blank (original Rogue falls back to the login name). */
export const DEFAULT_PLAYER_NAME = "名無し";

export const SETUP_TITLE = "冒険の準備";
export const NAME_LABEL = "名前:   ";
export const SEED_LABEL = "シード: ";
export const SEED_HINT = "数字を入力(空欄ならランダム)";
export const SEED_ERROR = "シードは1以上の数にしてください";
export const SETUP_HINT = "↑↓かTabで項目 / Enterで出発 / Escで戻る";

/** Under the name field: where the name shows, and how long it may be in full-width characters. */
export const formatNameHint = (maxFullWidthCharacters: number): string =>
	`墓石とランキングに出ます(全角${maxFullWidthCharacters}文字まで。空欄なら「${DEFAULT_PLAYER_NAME}」)`;

/** Shown instead of the game while the terminal is smaller than the map needs. */
export const formatTerminalTooSmall = (
	size: { readonly columns: number; readonly rows: number },
	required: { readonly columns: number; readonly rows: number },
): string =>
	`端末が小さすぎます(いま${size.columns}桁×${size.rows}行)。` +
	`地図をまるごと映すには${required.columns}桁×${required.rows}行以上が必要です。` +
	"ウィンドウを広げるか、Windows TerminalならCtrl+マイナスで文字を小さくしてください。広がればそのまま続きが表示されます。";
