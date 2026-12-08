import { Terminal } from "@xterm/xterm";
import type { Language } from "../src/shell/i18n/language.ts";
import {
	REQUIRED_COLUMNS,
	REQUIRED_ROWS,
} from "../src/shell/screens/terminalFit.tsx";
import { updateTerminalWidthsToInk } from "./inkWidths.ts";
import {
	type BrowserEventEmitter,
	createEventEmitter,
} from "./shims/events.ts";

// A terminal in the page (xterm.js) and the stdin/stdout pair Ink reads and
// writes, so the CLI's Ink app runs unchanged. The terminal is always
// exactly the size the game needs; its font shrinks with the window
// instead, so the whole level shows at once, as in the terminal.

const LARGEST_FONT_SIZE = 18;
const SMALLEST_FONT_SIZE = 6;
const HIDE_CURSOR = "\u001B[?25l";

export interface BrowserTerminal {
	readonly stdout: NodeJS.WriteStream;
	readonly stdin: NodeJS.ReadStream;
}

/** Ink's stdout: what it writes goes to the terminal; the size never changes. */
const createStdout = (terminal: Terminal): BrowserEventEmitter =>
	Object.assign(createEventEmitter(), {
		columns: REQUIRED_COLUMNS,
		rows: REQUIRED_ROWS,
		isTTY: true,
		write: (data: string): boolean => {
			terminal.write(data);
			return true;
		},
	});

/**
 * Ink's stdin: keys typed into the terminal are queued and announced with
 * "readable", the way Node's stdin hands raw-mode input to Ink.
 */
const createStdin = (terminal: Terminal): BrowserEventEmitter => {
	const pending: string[] = [];
	const doNothing = (): void => {};
	const stdin = Object.assign(createEventEmitter(), {
		isTTY: true,
		setRawMode: doNothing,
		setEncoding: doNothing,
		ref: doNothing,
		unref: doNothing,
		read: (): string | null => pending.shift() ?? null,
	});
	terminal.onData((data) => {
		pending.push(data);
		stdin.emit("readable");
	});
	return stdin;
};

/**
 * The largest font at which the whole terminal fits the container's width
 * and, below where it starts on the page, the window's height — the notices
 * (the staircase's, the quit prompt) sit on its last rows, and a terminal
 * taller than the window hid them below the fold.
 */
const updateFontSizeToFit = (
	terminal: Terminal,
	container: HTMLElement,
): void => {
	const screen = container.querySelector<HTMLElement>(".xterm-screen");
	if (screen === null) {
		return;
	}
	const top = screen.getBoundingClientRect().top + window.scrollY;
	for (
		let fontSize = LARGEST_FONT_SIZE;
		fontSize >= SMALLEST_FONT_SIZE;
		fontSize--
	) {
		terminal.options.fontSize = fontSize;
		const { width, height } = screen.getBoundingClientRect();
		if (width <= container.clientWidth && top + height <= window.innerHeight) {
			return;
		}
	}
};

/**
 * The CJK fonts behind the Latin monospace, by language: Japanese ones whose
 * kana fill exactly two cells, or for Chinese the region's own, so a
 * character shared by both scripts is drawn in the shape its readers expect
 * (the browser picks glyphs by font, not by the page's lang).
 */
const CJK_FONTS: Readonly<Record<Language, string>> = {
	ja: '"BIZ UDGothic", "MS Gothic", "Osaka-Mono", "Noto Sans Mono CJK JP"',
	en: '"BIZ UDGothic", "MS Gothic", "Osaka-Mono", "Noto Sans Mono CJK JP"',
	"zh-Hans":
		'"Noto Sans Mono CJK SC", "Microsoft YaHei", "PingFang SC", "MS Gothic"',
	"zh-Hant":
		'"Noto Sans Mono CJK TC", "Microsoft JhengHei", "PingFang TC", "MS Gothic"',
};

export const createBrowserTerminal = (
	container: HTMLElement,
	language: Language,
): BrowserTerminal => {
	const terminal = new Terminal({
		cols: REQUIRED_COLUMNS,
		rows: REQUIRED_ROWS,
		/* Ink writes bare "\n", which a real terminal's line discipline turns into "\r\n" */
		convertEol: true,
		cursorBlink: false,
		/* emoji first (only for emoji codepoints — style.css), then a Latin monospace, then the language's CJK fonts */
		fontFamily: `"Map Emoji", "Cascadia Mono", Consolas, Menlo, ${CJK_FONTS[language]}, monospace`,
		lineHeight: 1.1,
		theme: { background: "#000000" },
		allowProposedApi: true,
	});
	updateTerminalWidthsToInk(terminal.unicode);
	/* as in Windows Terminal or VS Code's: Ctrl+C with text selected copies it instead of going to the game (xterm.js's selection is its own, not the page's, so the browser's copy never sees it) */
	terminal.attachCustomKeyEventHandler((event) => {
		const isCopy =
			event.type === "keydown" &&
			(event.ctrlKey || event.metaKey) &&
			event.key.toLowerCase() === "c" &&
			terminal.hasSelection();
		if (!isCopy) {
			return true;
		}
		void navigator.clipboard.writeText(terminal.getSelection());
		terminal.clearSelection();
		event.preventDefault();
		return false;
	});
	terminal.open(container);
	terminal.write(HIDE_CURSOR);
	updateFontSizeToFit(terminal, container);
	const refit = (): void => updateFontSizeToFit(terminal, container);
	window.addEventListener("resize", refit);
	/* opening or closing the page's 操作方法 above moves the terminal up or down; "toggle" doesn't bubble, hence capture */
	document.addEventListener("toggle", refit, true);
	terminal.focus();
	return {
		stdout: createStdout(terminal) as unknown as NodeJS.WriteStream,
		stdin: createStdin(terminal) as unknown as NodeJS.ReadStream,
	};
};
