import type { GameState } from "../game/state.js";
// System notices (app/session concerns, never part of GameState). They speak
// in polite style to contrast with the plain style of in-world log lines —
// see the log/notice distinction in docs/tasks/game.md.

/** Shown when keypresses arrive as full-width characters (IME in full-width mode). */
export const FULL_WIDTH_INPUT_WARNING =
	"全角入力モードになっています。半角入力に切り替えてください";

/** Shown once the shell is writing the suspend save and about to exit. */
export const GAME_SAVED_MESSAGE =
	"セーブしました。次に起動したとき「つづきから」で再開できます";

/** The browser version's twin of GAME_SAVED_MESSAGE — it has no title screen and resumes the save as soon as the page opens. */
export const BROWSER_GAME_SAVED_MESSAGE =
	"セーブしました。このページを開き直すと続きから再開します";

/** Shown once at boot when a save existed but couldn't be loaded (corrupted, or from an incompatible version). Browser version — it starts a fresh run right away. */
export const SAVE_LOAD_WARNING_MESSAGE =
	"保存データを読み込めませんでした(壊れているか、対応していない形式です)。新しく開始します";

/** The CLI's twin of SAVE_LOAD_WARNING_MESSAGE, shown on the title — the unreadable file was deleted there, and the player picks what's next. */
export const SAVE_DISCARDED_NOTICE =
	"保存データを読み込めなかったので削除しました(壊れているか、対応していない形式です)";

/** Original Rogue's "really quit?" (`Q`), over the map. */
export const QUIT_CONFIRM_PROMPT =
	"本当にやめますか? セーブはされません(yでやめる、ほかのキーで続ける)";

/** Shown under the score once the run has ended (dead or won). */
export const RUN_ENDED_PROMPT = "何かキーを押すとタイトルに戻ります";

/** Title line atop the inventory overlay while it's open. */
export const INVENTORY_TITLE = "持ち物(Escで閉じる)";

/** Shown inside the inventory overlay when nothing is held. */
export const INVENTORY_EMPTY_MESSAGE = "何も持っていません";

/** Shown after choosing to throw a weapon, until a direction is pressed. */
export const THROW_DIRECTION_PROMPT =
	"どの方向に投げますか(矢印キー・hjkl・テンキー、斜めはyubnか7913。Escでやめる)";

/** Shown after choosing to zap a wand, until a direction is pressed. */
export const ZAP_DIRECTION_PROMPT =
	"どの方向に振りますか(矢印キー・hjkl・テンキー、斜めはyubnか7913。Escでやめる)";

/** Shown while picking which held item a targeted scroll (the identify scroll) applies to. */
export const ITEM_TARGET_PROMPT = "対象を選んでください(Escで閉じる)";

/**
 * Shown while the player stands on the staircase, which only `>` (down) or
 * `<` (up, with the amulet) takes — original Rogue's keys; stepping on it
 * does nothing by itself. Undefined anywhere else.
 */
export const resolveStairsHint = (state: GameState): string | undefined => {
	if (
		state.status !== "playing" ||
		state.player.x !== state.stairs.x ||
		state.player.y !== state.stairs.y
	) {
		return undefined;
	}
	return state.hasAmulet
		? "階段です。Shift+,(<)で上ります(Shift+.(>)で下ります)"
		: "階段です。Shift+.(>)で下ります";
};
