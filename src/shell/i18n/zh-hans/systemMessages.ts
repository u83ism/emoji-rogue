import type { DiscoveryFamily } from "../../../game/items/nicknames.ts";
import type { GameState } from "../../../game/state.ts";
import type { StairsOption } from "../../stairsChoice.ts";

// System notices (app/session concerns, never part of GameState), in
// Simplified Chinese — see the log/notice distinction in docs/tasks/game.md.

/** Shown when keypresses arrive as full-width characters (IME in full-width mode). */
export const FULL_WIDTH_INPUT_WARNING = "当前是全角输入模式。请切换到半角输入";

/** Shown while a held rest or search is stopped — an enemy in sight, or a hit. */
export const REST_INTERRUPTED_NOTICE =
	"附近有敌人，无法按住按键连续休息。请一次按一下";

/** Shown once the shell is writing the suspend save and about to exit. */
export const GAME_SAVED_MESSAGE = "已保存。下次启动时可从「继续」接着玩";

/** Shown on the title once an unreadable save file was deleted. */
export const SAVE_DISCARDED_NOTICE =
	"无法读取存档，已将其删除（存档已损坏或格式不受支持）";

/** Original Rogue's "really quit?" (`Q`), over the map. */
export const QUIT_CONFIRM_PROMPT =
	"真的要放弃吗？不会保存（按y放弃，按其他键继续）";

/** Shown under the map once the run has ended (dead or won). */
export const RUN_ENDED_PROMPT = "按任意键继续";

/** Under the map while watching a replay: where it is, and the keys. */
export const formatReplayNotice = (
	step: number,
	total: number,
	actionsPerSecond: number,
	paused: boolean,
): string =>
	step >= total
		? `回放结束（共${total}步）。按Esc返回标题`
		: `回放 ${step}/${total}步 ${paused ? "暂停中（按→前进一步）" : `每秒${actionsPerSecond}步`} — Space暂停，↑↓调整速度，Esc停止`;

/** The run's seed (GameState.seed) — the same seed rebuilds the same dungeon. */
export const formatSeedNotice = (seed: number): string =>
	`这次冒险的种子：${seed}`;

/** Title line atop the inventory overlay while it's open. */
export const INVENTORY_TITLE = "背包（Enter选择，Esc关闭）";

/** Title line atop the log overlay (LOG_KEY). */
export const EVENT_LOG_TITLE = "日志（从旧到新，Esc返回）";

/** Shown inside the log overlay before anything has happened. */
export const EVENT_LOG_EMPTY_MESSAGE = "还什么都没发生";

/** Shown inside the inventory overlay when nothing is held. */
export const INVENTORY_EMPTY_MESSAGE = "什么也没带";

/** Shown after choosing to throw a weapon, until a direction is pressed. */
export const THROW_DIRECTION_PROMPT =
	"往哪个方向投掷？（方向键、hjkl、小键盘，斜向用yubn或7913，Esc返回）";

/** Shown after choosing to zap a wand, until a direction is pressed. */
export const ZAP_DIRECTION_PROMPT =
	"往哪个方向挥动？（方向键、hjkl、小键盘，斜向用yubn或7913，Esc返回）";

/** Shown over the list `t` opens when no usable weapon is registered for it. */
export const THROW_PICK_PROMPT = "投掷哪一个？（Enter确定并设为t键，Esc返回）";

/** Shown by `t` when no held weapon can be thrown. */
export const NOTHING_TO_THROW_MESSAGE = "没有可以投掷的东西（Esc返回）";

/** Shown while picking which held item a targeted scroll (the identify scroll) applies to. */
export const ITEM_TARGET_PROMPT = "请选择对象（Enter确定，Esc返回）";

/** Under the verb menu shown after choosing an item. */
export const ITEM_VERB_HINT = "Enter确定，Esc返回";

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
		? "这里是楼梯。按Shift+,（<）向上（按Shift+.（>）向下）"
		: "这里是楼梯。按Shift+.（>）向下";
};

/** The staircase prompt (shell/stairsChoice.ts), shown in the stairs hint's place after walking onto them: its lead-in, each option, and the keys. */
export const STAIRS_CHOICE_PROMPT = "这里是楼梯。";
export const STAIRS_OPTION_LABELS: Readonly<Record<StairsOption, string>> = {
	descend: "下楼",
	ascend: "上楼",
	stay: "不下楼",
};
export const STAIRS_CHOICE_HINT = "←→选择，Enter确定，Esc不下楼";

/** Shown while a nickname is typed for the chosen item's kind (original Rogue's `c`). */
export const NAME_ITEM_PROMPT =
	"请输入称呼（Enter确定，Esc返回；留空则删除称呼）";

/** The discoveries overlay's title line (DISCOVERIES_KEY, original Rogue's `D`). */
export const DISCOVERIES_TITLE = "已发现的物品（Esc返回）";

/** Each family's heading in the discoveries overlay. */
export const DISCOVERY_FAMILY_NAMES: Readonly<Record<DiscoveryFamily, string>> =
	{ potion: "药水", scroll: "卷轴", ring: "戒指", wand: "魔杖" };

/** Under a family's heading when nothing of it is known or called yet. */
export const DISCOVERIES_NONE_MESSAGE = "还没有";
