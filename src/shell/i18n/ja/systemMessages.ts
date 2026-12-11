import type { DiscoveryFamily } from "../../../game/items/nicknames.ts";
import type { GameState } from "../../../game/state.ts";
import type { StairsOption } from "../../stairsChoice.ts";
// System notices (app/session concerns, never part of GameState). They speak
// in polite style to contrast with the plain style of in-world log lines —
// see the log/notice distinction in docs/tasks/game.md.

/** Shown when keypresses arrive as full-width characters (IME in full-width mode). */
export const FULL_WIDTH_INPUT_WARNING =
	"全角入力モードになっています。半角入力に切り替えてください";

/** Shown while a held rest or search is stopped — an enemy in sight, or a hit — and the key's repeats are ignored. */
export const REST_INTERRUPTED_NOTICE =
	"敵がいるので、押しっぱなしでは休めません。休むときは1回ずつ押してください";

/** Shown once the shell is writing the suspend save and about to exit. */
export const GAME_SAVED_MESSAGE =
	"セーブしました。次に起動したとき「つづきから」で再開できます";

/** The CLI's twin of SAVE_LOAD_WARNING_MESSAGE, shown on the title — the unreadable file was deleted there, and the player picks what's next. */
export const SAVE_DISCARDED_NOTICE =
	"保存データを読み込めなかったので削除しました(壊れているか、対応していない形式です)";

/** Original Rogue's "really quit?" (`Q`), over the map. */
export const QUIT_CONFIRM_PROMPT =
	"本当にやめますか? セーブはされません(yでやめる、ほかのキーで続ける)";

/** Shown under the map once the run has ended (dead or won); a key goes on to the tombstone or the congratulations. */
export const RUN_ENDED_PROMPT = "何かキーを押すと次へ";

/** Under the map while watching a replay: where it is, and the keys. */
export const formatReplayNotice = (
	step: number,
	total: number,
	actionsPerSecond: number,
	paused: boolean,
): string =>
	step >= total
		? `リプレイの終わりです(${total}手)。Escでタイトルに戻ります`
		: `リプレイ ${step}/${total}手 ${paused ? "一時停止中(→で1手進む)" : `毎秒${actionsPerSecond}手`} — Spaceで一時停止、↑↓で速さ、Escでやめる`;

/** The run's seed (GameState.seed), on the manual's last page and the run's ending pages — the same seed rebuilds the same dungeon. */
export const formatSeedNotice = (seed: number): string =>
	`この冒険のシード: ${seed}`;

/** Title line atop the inventory overlay while it's open. */
export const INVENTORY_TITLE = "持ち物(Enterで選ぶ・Escで閉じる)";

/** Title line atop the log overlay (LOG_KEY). */
export const EVENT_LOG_TITLE = "ログ(古い順。Escで戻る)";

/** Shown inside the log overlay before anything has happened. */
export const EVENT_LOG_EMPTY_MESSAGE = "まだ何も起きていません";

/** Shown inside the inventory overlay when nothing is held. */
export const INVENTORY_EMPTY_MESSAGE = "何も持っていません";

/** Shown after choosing to throw a weapon, until a direction is pressed. */
export const THROW_DIRECTION_PROMPT =
	"どの方向に投げますか(矢印キー・hjkl・テンキー、斜めはyubnか7913。Escで戻る)";

/** Shown after choosing to zap a wand, until a direction is pressed. */
export const ZAP_DIRECTION_PROMPT =
	"どの方向に振りますか(矢印キー・hjkl・テンキー、斜めはyubnか7913。Escで戻る)";

/** Shown over the list `t` opens when no usable weapon is registered for it. */
export const THROW_PICK_PROMPT =
	"どれを投げますか(Enterで決めてtに登録・Escで戻る)";

/** Shown by `t` when no held weapon can be thrown. */
export const NOTHING_TO_THROW_MESSAGE =
	"投げられる物を持っていません(Escで戻る)";

/** Shown while picking which held item a targeted scroll (the identify scroll) applies to. */
export const ITEM_TARGET_PROMPT =
	"対象を選んでください(Enterで決める・Escで戻る)";

/** Under the verb menu shown after choosing an item. */
export const ITEM_VERB_HINT = "Enterで決める・Escで戻る";

/**
 * Shown while the player stands on the staircase, which only `>` (down) or
 * `<` (up, with the amulet) takes — original Rogue's keys; stepping on it
 * does nothing by itself. Undefined anywhere else.
 */
export const formatStairsHint = (state: GameState): string | undefined => {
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

/** The staircase prompt (shell/stairsChoice.ts), shown in the stairs hint's place after walking onto them: its lead-in, each option, and the keys. */
export const STAIRS_CHOICE_PROMPT = "階段です。";
export const STAIRS_OPTION_LABELS: Readonly<Record<StairsOption, string>> = {
	descend: "下りる",
	ascend: "上る",
	stay: "下りない",
};
export const STAIRS_CHOICE_HINT = "←→:選ぶ  Enter:決める  Esc:やめる";

/** Shown while a nickname is typed for the chosen item's kind (original Rogue's `c`). */
export const NAME_ITEM_PROMPT =
	"呼び名を入力してください(Enterで決める・Escで戻る。空にすると呼び名を外します)";

/** The discoveries overlay's title line (DISCOVERIES_KEY, original Rogue's `D`). */
export const DISCOVERIES_TITLE = "発見の一覧(Escで戻る)";

/** Each family's heading in the discoveries overlay. */
export const DISCOVERY_FAMILY_NAMES: Readonly<Record<DiscoveryFamily, string>> =
	{ potion: "薬", scroll: "巻物", ring: "指輪", wand: "杖" };

/** Under a family's heading when nothing of it is known or called yet. */
export const DISCOVERIES_NONE_MESSAGE = "まだありません";
