import type { Key } from "ink";
import type { Action, Direction } from "./state.ts";

const moveAction = (direction: Direction): Action => ({
	type: "move",
	payload: { direction },
});

/** The direction letters and digits: original Rogue's hjkl/yubn, and the number pad with NumLock on (8 up, 7 up-left …). */
const DIRECTION_KEYS: Readonly<Record<string, Direction>> = {
	k: "north",
	j: "south",
	h: "west",
	l: "east",
	y: "northwest",
	u: "northeast",
	b: "southwest",
	n: "southeast",
	"8": "north",
	"2": "south",
	"4": "west",
	"6": "east",
	"7": "northwest",
	"9": "northeast",
	"1": "southwest",
	"3": "southeast",
};

/**
 * The direction a keypress means, or undefined: the arrow keys, hjkl and
 * yubn, and the number pad — its digits with NumLock on, and with it off
 * the Home/PageUp/End/PageDown its 7/9/1/3 send for the diagonals. Shared
 * by moving, the throw/zap direction prompt, and the menus' cursors and
 * page turns (title, 操作方法, 図鑑, license, replay).
 */
/** The fields of Ink's `Key` toDirection reads — the menus' own key type (screenTypes.ts's ScreenKey) passes too, without the keys only the map uses. */
export type DirectionKey = Pick<
	Key,
	"upArrow" | "downArrow" | "leftArrow" | "rightArrow"
> &
	Partial<Pick<Key, "home" | "pageUp" | "end" | "pageDown">>;

export const toDirection = (
	input: string,
	key: DirectionKey,
): Direction | undefined => {
	if (key.upArrow) {
		return "north";
	}
	if (key.downArrow) {
		return "south";
	}
	if (key.leftArrow) {
		return "west";
	}
	if (key.rightArrow) {
		return "east";
	}
	if (key.home) {
		return "northwest";
	}
	if (key.pageUp) {
		return "northeast";
	}
	if (key.end) {
		return "southwest";
	}
	if (key.pageDown) {
		return "southeast";
	}
	return DIRECTION_KEYS[input];
};

/** The run keys: original Rogue's HJKL/YUBN, Shift and a direction letter. */
const DASH_KEYS: Readonly<Record<string, Direction>> = {
	K: "north",
	J: "south",
	H: "west",
	L: "east",
	Y: "northwest",
	U: "northeast",
	B: "southwest",
	N: "southeast",
};

/**
 * Maps one keypress (as Ink's `useInput` reports it) to an `Action`.
 * Arrow keys, vi keys (hjkl, yubn for the diagonals) and the number pad all move; `.` or space waits one turn;
 * `>`/`<` take the stairs and `s` searches (original Rogue's keys);
 * `S` suspend-saves (also the original's). Quitting is not here: the shell asks first on `Q`,
 * like the original's "really quit?", and only then dispatches the `quit` action
 * (shell/screens/screen.ts). Unbound keys map to `undefined` so the shell can ignore
 * them without consuming a turn.
 */
export const toAction = (input: string, key: Key): Action | undefined => {
	const direction = toDirection(input, key);
	if (direction !== undefined) {
		return moveAction(direction);
	}
	if (input === "." || input === " ") {
		return { type: "wait" };
	}
	if (input === ">") {
		return { type: "descend" };
	}
	if (input === "<") {
		return { type: "ascend" };
	}
	if (input === "s") {
		return { type: "search" };
	}
	if (input === "S") {
		return { type: "save" };
	}
	return undefined;
};

/** Running (走る): played by the shell as a string of moves (shell/dash.ts), never an Action itself. */
export type DashCommand = {
	readonly type: "dash";
	readonly payload: { readonly direction: Direction };
};

/** What a keypress on the map asks for: one action, or a run. */
export type Command = Action | DashCommand;

/**
 * toAction, plus running: Shift and hjkl/yubn (original Rogue's HJKL/YUBN),
 * or Shift and an arrow key — the number pad's too, which with NumLock off
 * sends the arrows and Home/PageUp/End/PageDown.
 */
export const toCommand = (input: string, key: Key): Command | undefined => {
	const dashDirection =
		DASH_KEYS[input] ?? (key.shift ? toDirection(input, key) : undefined);
	return dashDirection === undefined
		? toAction(input, key)
		: { type: "dash", payload: { direction: dashDirection } };
};

/* Kana, kanji, CJK punctuation (incl. the U+3000 full-width space the space
 * key produces), and full-width forms — what a Japanese IME left in
 * full-width mode emits instead of the keys this game binds. */
const FULL_WIDTH_PATTERN = /[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/;

/**
 * Whether a keypress looks like it came from an IME in full-width mode.
 * In that mode most bound keys never reach the game (the IME swallows them
 * into its composition buffer), so the shell warns instead of guessing what
 * the player meant.
 */
export const isFullWidthInput = (input: string): boolean =>
	FULL_WIDTH_PATTERN.test(input);
