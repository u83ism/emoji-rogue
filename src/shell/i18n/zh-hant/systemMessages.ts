import type { DiscoveryFamily } from "../../../game/items/nicknames.ts";
import type { GameState } from "../../../game/state.ts";
import type { StairsOption } from "../../stairsChoice.ts";

// System notices (app/session concerns, never part of GameState), in
// Traditional Chinese — see the log/notice distinction in docs/tasks/game.md.

/** Shown when keypresses arrive as full-width characters (IME in full-width mode). */
export const FULL_WIDTH_INPUT_WARNING = "目前是全形輸入模式。請切換到半形輸入";

/** Shown while a held rest or search is stopped — an enemy in sight, or a hit. */
export const REST_INTERRUPTED_NOTICE =
	"附近有敵人，無法按住按鍵連續休息。請一次按一下";

/** Shown once the shell is writing the suspend save and about to exit. */
export const GAME_SAVED_MESSAGE = "已儲存。下次啟動時可從「繼續」接著玩";

/** Shown on the title once an unreadable save file was deleted. */
export const SAVE_DISCARDED_NOTICE =
	"無法讀取存檔，已將其刪除（存檔已損壞或格式不受支援）";

/** Original Rogue's "really quit?" (`Q`), over the map. */
export const QUIT_CONFIRM_PROMPT =
	"真的要放棄嗎？不會儲存（按y放棄，按其他鍵繼續）";

/** Shown under the map once the run has ended (dead or won). */
export const RUN_ENDED_PROMPT = "按任意鍵繼續";

/** Under the map while watching a replay: where it is, and the keys. */
export const formatReplayNotice = (
	step: number,
	total: number,
	actionsPerSecond: number,
	paused: boolean,
): string =>
	step >= total
		? `重播結束（共${total}步）。按Esc返回標題`
		: `重播 ${step}/${total}步 ${paused ? "暫停中（按→前進一步）" : `每秒${actionsPerSecond}步`} — Space暫停，↑↓調整速度，Esc停止`;

/** The run's seed (GameState.seed) — the same seed rebuilds the same dungeon. */
export const formatSeedNotice = (seed: number): string =>
	`這次冒險的種子：${seed}`;

/** Title line atop the inventory overlay while it's open. */
export const INVENTORY_TITLE = "背包（Enter選擇，Esc關閉）";

/** Title line atop the log overlay (LOG_KEY). */
export const EVENT_LOG_TITLE = "日誌（從舊到新，Esc返回）";

/** Shown inside the log overlay before anything has happened. */
export const EVENT_LOG_EMPTY_MESSAGE = "還什麼都沒發生";

/** Shown inside the inventory overlay when nothing is held. */
export const INVENTORY_EMPTY_MESSAGE = "什麼也沒帶";

/** Shown after choosing to throw a weapon, until a direction is pressed. */
export const THROW_DIRECTION_PROMPT =
	"往哪個方向投擲？（方向鍵、hjkl、數字鍵盤，斜向用yubn或7913，Esc返回）";

/** Shown after choosing to zap a wand, until a direction is pressed. */
export const ZAP_DIRECTION_PROMPT =
	"往哪個方向揮動？（方向鍵、hjkl、數字鍵盤，斜向用yubn或7913，Esc返回）";

/** Shown over the list `t` opens when no usable weapon is registered for it. */
export const THROW_PICK_PROMPT = "投擲哪一個？（Enter確定並設為t鍵，Esc返回）";

/** Shown by `t` when no held weapon can be thrown. */
export const NOTHING_TO_THROW_MESSAGE = "沒有可以投擲的東西（Esc返回）";

/** Shown while picking which held item a targeted scroll (the identify scroll) applies to. */
export const ITEM_TARGET_PROMPT = "請選擇對象（Enter確定，Esc返回）";

/** Under the verb menu shown after choosing an item. */
export const ITEM_VERB_HINT = "Enter確定，Esc返回";

/** Shown while the player stands on the staircase, which only `>` (down) or `<` (up, with the amulet) takes. */
export const formatStairsHint = (state: GameState): string | undefined => {
	if (
		state.status !== "playing" ||
		state.player.x !== state.stairs.x ||
		state.player.y !== state.stairs.y
	) {
		return undefined;
	}
	return state.hasAmulet
		? "這裡是樓梯。按Shift+,（<）向上（按Shift+.（>）向下）"
		: "這裡是樓梯。按Shift+.（>）向下";
};

/** The staircase prompt (shell/stairsChoice.ts), shown in the stairs hint's place after walking onto them: its lead-in, each option, and the keys. */
export const STAIRS_CHOICE_PROMPT = "這裡是樓梯。";
export const STAIRS_OPTION_LABELS: Readonly<Record<StairsOption, string>> = {
	descend: "下樓",
	ascend: "上樓",
	stay: "不下樓",
};
export const STAIRS_CHOICE_HINT = "←→選擇，Enter確定，Esc不下樓";

/** Shown while a nickname is typed for the chosen item's kind (original Rogue's `c`). */
export const NAME_ITEM_PROMPT =
	"請輸入稱呼（Enter確定，Esc返回；留空則刪除稱呼）";

/** The discoveries overlay's title line (DISCOVERIES_KEY, original Rogue's `D`). */
export const DISCOVERIES_TITLE = "已發現的物品（Esc返回）";

/** Each family's heading in the discoveries overlay. */
export const DISCOVERY_FAMILY_NAMES: Readonly<Record<DiscoveryFamily, string>> =
	{ potion: "藥水", scroll: "捲軸", ring: "戒指", wand: "魔杖" };

/** Under a family's heading when nothing of it is known or called yet. */
export const DISCOVERIES_NONE_MESSAGE = "還沒有";
