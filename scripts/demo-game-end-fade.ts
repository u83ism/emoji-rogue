// Mock-ups of fading in the pages a finished run ends on, to compare on
// screen before one goes into the game. Emoji keep their own colors and
// can't be dimmed, so each tombstone mock-up gets the emoji in a different
// way while the words come in. Everything comes in on a sweep from the
// top-left to the bottom-right, as the map does on arriving at a floor; the
// words show at once, character by character, with no gray steps. Run:
//
//   npx unrun scripts/demo-game-end-fade.ts [seed]
//
// Keys: 0-5 pick a mock-up and play it, space plays it again, ←/→ change
// the speed, q quits. The terminal needs the game's own size (160 columns
// or more).
import { Box, render, Text, useApp, useInput } from "ink";
import React, { useEffect, useState } from "react";
import {
	buildDungeonGameState,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../src/game/index.ts";
import type { GameState } from "../src/game/state.ts";
import {
	formatGlyphForTerminal,
	parseTerminalProfile,
} from "../src/renderer/index.ts";
import { JA_WORDING } from "../src/shell/i18n/wording.ts";
import {
	buildRankingEntry,
	type RankingEntry,
} from "../src/shell/ranking/ranking.ts";
import { listSaleLines } from "../src/shell/screens/gameEnd/salesPage.tsx";
import {
	buildGroundRow,
	buildTombstoneRows,
	TOMBSTONE_COLUMNS,
} from "../src/shell/screens/gameEnd/tombstone.ts";
import {
	FADE_FROM_COLOR,
	mixColor,
} from "../src/shell/screens/playing/floorArrivalMap.ts";
import { calculateTextWidth } from "../src/shell/screens/textPages/pagination.ts";

const seed = Number(process.argv[2] ?? Date.now());
const terminalProfile = parseTerminalProfile(process.env.TERM_PROGRAM);
const PAGE_WIDTH = DUNGEON_WIDTH * 2;
const wording = JA_WORDING;

const baseState = buildDungeonGameState(DUNGEON_WIDTH, DUNGEON_HEIGHT, seed);
const wonState: GameState = {
	...baseState,
	playerName: "ゆうやみ",
	status: "won",
	hasAmulet: true,
	goldCollected: 2345,
};
const killedEntry: RankingEntry = {
	score: 1234,
	playerName: "ゆうやみ",
	outcome: "killed",
	floor: 12,
	deathCause: "hunger",
	endedAt: Date.now(),
};
const wonEntry: RankingEntry = buildRankingEntry(wonState, Date.now()) ?? {
	...killedEntry,
	outcome: "won",
};

// ── colors: the game uses the terminal's default; these are the mock-up's ──

const TEXT_COLOR = "#e8e8e8";
const HEADLINE_COLOR = "#ffd75f";
/** Mock-up 2's shadows behind each emoji before it comes in. */
const SHADE: Readonly<Record<string, string>> = {
	"🪦": "#6e6e6e",
	"🌱": "#3d7a35",
	"💐": "#a0507a",
};

type MockUp =
	| "instant"
	| "staged"
	| "shadows"
	| "words-only"
	| "victory"
	| "sales";

const MOCK_UPS: readonly {
	readonly key: string;
	readonly mockUp: MockUp;
	readonly label: string;
	readonly durationMs: number;
}[] = [
	{
		key: "0",
		mockUp: "instant",
		label: "墓: 今のまま(パッと出る)",
		durationMs: 0,
	},
	{
		key: "1",
		mockUp: "staged",
		label: "墓1: 地面→石を下から1段ずつ→文字が左上から順に現れる",
		durationMs: 2200,
	},
	{
		key: "2",
		mockUp: "shadows",
		label:
			"墓2: 絵文字の影(背景色)が左上から明るくなって絵文字に替わり、文字も左上から順に現れる",
		durationMs: 2000,
	},
	{
		key: "3",
		mockUp: "words-only",
		label: "墓3: 絵文字は最初から、刻まれた文字だけ左上から順に現れる",
		durationMs: 1500,
	},
	{
		key: "4",
		mockUp: "victory",
		label:
			"クリア: 文字が左上から順に現れ、帯の絵文字は半分明るくなった所から出る",
		durationMs: 1500,
	},
	{
		key: "5",
		mockUp: "sales",
		label: "売却一覧: 全体が左上から順に現れる",
		durationMs: 1300,
	},
];

const SPEEDS = [0.5, 0.75, 1, 1.5, 2] as const;

/** 0-1: how far `progress` is through the stretch from `from` to `to`. */
const toStretch = (progress: number, from: number, to: number): number =>
	Math.min(1, Math.max(0, (progress - from) / (to - from)));

const fadeTo = (color: string, amount: number): string =>
	mixColor(FADE_FROM_COLOR, color, amount);

// ── the diagonal sweep ──

/** The box the diagonal crosses, in page columns and rows. */
interface SweepBounds {
	readonly left: number;
	readonly top: number;
	readonly width: number;
	readonly height: number;
}

/** The share of the fade the diagonal takes to cross; each spot fades over the rest. */
const SWEEP_SHARE = 0.6;

/** How far up from black the spot at (x, y) is, `progress` (0-1) into the sweep. */
type Sweep = (x: number, y: number) => number;

const toSweep =
	(progress: number, bounds: SweepBounds): Sweep =>
	(x, y) => {
		const across = Math.min(1, Math.max(0, (x - bounds.left) / bounds.width));
		const down = Math.min(1, Math.max(0, (y - bounds.top) / bounds.height));
		const start = ((across + down) / 2) * SWEEP_SHARE;
		return toStretch(progress, start, start + (1 - SWEEP_SHARE));
	};

/** How far the sweep has a character lit when it comes in. */
const TEXT_SHOWN_FROM = 0.5;

/** A line of text starting at column `left` of row `y`, each character its own shade of the sweep. */
const SweptText = ({
	text,
	left,
	y,
	color,
	bold,
	sweep,
}: {
	readonly text: string;
	readonly left: number;
	readonly y: number;
	readonly color: string;
	readonly bold: boolean;
	readonly sweep: Sweep;
}) => {
	let column = left;
	const characters = Array.from(text).map((character) => {
		const amount = sweep(column, y);
		const width = calculateTextWidth(character);
		column += width;
		/*
		 * Each character goes from nothing straight to its full color once
		 * the sweep has it half lit — no gray steps in between (本人,
		 * 2026-12-11). Dark text would show as gray anyway on a terminal that
		 * lifts text too close to its background (VS Code's minimum contrast
		 * ratio).
		 */
		return amount < TEXT_SHOWN_FROM
			? { character: " ".repeat(width), shade: undefined }
			: { character, shade: color };
	});
	return React.createElement(
		Text,
		{ bold },
		...characters.map(({ character, shade }, index) =>
			shade === undefined
				? React.createElement(Text, { key: index }, character)
				: React.createElement(Text, { key: index, color: shade }, character),
		),
	);
};

const toCenteredLeft = (text: string): number =>
	Math.floor((PAGE_WIDTH - calculateTextWidth(text)) / 2);

// ── the tombstone, split so each part can come in on its own ──

const stone = formatGlyphForTerminal("🪦", terminalProfile);
const tombstoneRows = buildTombstoneRows(
	{
		playerName: killedEntry.playerName,
		gold: killedEntry.score,
		epitaph: wording.gameEndText.formatRunEnd(killedEntry),
		year: new Date(killedEntry.endedAt).getFullYear(),
	},
	terminalProfile,
	wording,
);
const groundRow = buildGroundRow(Math.floor(PAGE_WIDTH / 2));
/** The stone's top two rows have no words; the rest are stone + words + stone. */
const WORDLESS_ROWS = 2;
const STONE_LEFT = Math.floor((PAGE_WIDTH - TOMBSTONE_COLUMNS) / 2);
/** The stone's own box: the ground beyond it clamps to the box's edges. */
const STONE_BOUNDS: SweepBounds = {
	left: STONE_LEFT,
	top: 0,
	width: TOMBSTONE_COLUMNS,
	height: tombstoneRows.length,
};
const CELL_PATTERN = new RegExp(`${stone}|🌱|💐| {2}`, "gu");

/** Per tile: undefined shows the emoji itself, a number its shadow that far up from black. */
type ShadowAt = (x: number, y: number) => number | undefined;

/** A row of emoji tiles starting at column `left`, each one itself or its shadow. */
const EmojiRow = ({
	row,
	left,
	y,
	shadowAt,
}: {
	readonly row: string;
	readonly left: number;
	readonly y: number;
	readonly shadowAt: ShadowAt | undefined;
}) => {
	if (shadowAt === undefined) {
		return React.createElement(Text, null, row);
	}
	const cells = row.match(CELL_PATTERN) ?? [];
	return React.createElement(
		Text,
		null,
		...cells.map((cell, index) => {
			const shade = SHADE[cell.trimEnd()];
			const amount = shadowAt(left + index * 2, y);
			if (shade === undefined || amount === undefined) {
				return React.createElement(Text, { key: index }, cell);
			}
			return React.createElement(
				Text,
				{ key: index, backgroundColor: fadeTo(shade, amount) },
				"  ",
			);
		}),
	);
};

interface TombstoneLook {
	/** Rows of the stone shown, counted from the bottom (ground not included). */
	readonly rowsShown: number;
	readonly isGroundShown: boolean;
	readonly shadowAt: ShadowAt | undefined;
	readonly words: Sweep;
}

const toTombstoneLook = (mockUp: MockUp, progress: number): TombstoneLook => {
	const allRows = tombstoneRows.length;
	switch (mockUp) {
		case "staged":
			return {
				isGroundShown: progress >= 0.05,
				rowsShown: Math.floor(toStretch(progress, 0.1, 0.45) * allRows),
				shadowAt: undefined,
				words: toSweep(toStretch(progress, 0.45, 1), STONE_BOUNDS),
			};
		case "shadows": {
			const shadows = toSweep(toStretch(progress, 0, 0.6), STONE_BOUNDS);
			return {
				isGroundShown: true,
				rowsShown: allRows,
				shadowAt: (x, y) => {
					const amount = shadows(x, y);
					return amount >= 1 ? undefined : amount;
				},
				words: toSweep(toStretch(progress, 0.35, 1), STONE_BOUNDS),
			};
		}
		case "words-only":
			return {
				isGroundShown: true,
				rowsShown: allRows,
				shadowAt: undefined,
				words: toSweep(progress, STONE_BOUNDS),
			};
		case "instant":
		case "victory":
		case "sales":
			return {
				isGroundShown: true,
				rowsShown: allRows,
				shadowAt: undefined,
				words: () => 1,
			};
	}
};

const Tombstone = ({ look }: { readonly look: TombstoneLook }) => {
	const firstShown = tombstoneRows.length - look.rowsShown;
	const blankRow = " ".repeat(TOMBSTONE_COLUMNS);
	return React.createElement(
		Box,
		{ flexDirection: "column", width: PAGE_WIDTH },
		React.createElement(
			Box,
			{ flexDirection: "column", paddingLeft: STONE_LEFT },
			...tombstoneRows.map((row, index) => {
				if (index < firstShown) {
					return React.createElement(Text, { key: index }, blankRow);
				}
				if (index < WORDLESS_ROWS) {
					return React.createElement(EmojiRow, {
						key: index,
						row,
						left: STONE_LEFT,
						y: index,
						shadowAt: look.shadowAt,
					});
				}
				const words = row.slice(stone.length, row.length - stone.length);
				return React.createElement(
					Box,
					{ key: index },
					React.createElement(EmojiRow, {
						row: stone,
						left: STONE_LEFT,
						y: index,
						shadowAt: look.shadowAt,
					}),
					React.createElement(SweptText, {
						text: words,
						left: STONE_LEFT + 2,
						y: index,
						color: TEXT_COLOR,
						bold: false,
						sweep: look.words,
					}),
					React.createElement(EmojiRow, {
						row: stone,
						left: STONE_LEFT + TOMBSTONE_COLUMNS - 2,
						y: index,
						shadowAt: look.shadowAt,
					}),
				);
			}),
		),
		look.isGroundShown
			? React.createElement(EmojiRow, {
					row: groundRow,
					left: 0,
					y: tombstoneRows.length,
					shadowAt: look.shadowAt,
				})
			: React.createElement(Text, null, " "),
	);
};

// ── the win's pages: a copy of the game's that can fade, kept on once lit (the game's own
// centers and colors a little apart — named yellow, Ink's centering) ──

/** Lines of a centered page, top to bottom; undefined is a blank row. */
interface PageLine {
	readonly text: string;
	readonly color: string;
	readonly bold?: boolean;
	/** Where the line starts; centered on its own when left out. */
	readonly left?: number;
}

const toPageBounds = (
	lines: readonly (PageLine | undefined)[],
): SweepBounds => {
	const widest = Math.max(
		...lines.map((line) =>
			line === undefined ? 0 : calculateTextWidth(line.text),
		),
	);
	return {
		left: Math.floor((PAGE_WIDTH - widest) / 2),
		top: 0,
		width: widest,
		height: lines.length,
	};
};

/** A centered page whose every line comes in on the sweep. */
const SweptPage = ({
	lines,
	sweep,
}: {
	readonly lines: readonly (PageLine | undefined)[];
	readonly sweep: Sweep;
}) =>
	React.createElement(
		Box,
		{ flexDirection: "column", width: PAGE_WIDTH },
		...lines.map((line, y) =>
			line === undefined
				? React.createElement(Text, { key: y }, " ")
				: React.createElement(
						Box,
						{ key: y, paddingLeft: line.left ?? toCenteredLeft(line.text) },
						React.createElement(SweptText, {
							text: line.text,
							left: line.left ?? toCenteredLeft(line.text),
							y,
							color: line.color,
							bold: line.bold ?? false,
							sweep,
						}),
					),
		),
	);

const BANNER_CELLS = 16;
const BANNER_LEFT = (PAGE_WIDTH - BANNER_CELLS * 2) / 2;
const VICTORY_LINES: readonly (PageLine | undefined)[] = [
	undefined,
	undefined,
	{
		text: wording.gameEndText.VICTORY_HEADLINE,
		color: HEADLINE_COLOR,
		bold: true,
	},
	undefined,
	...wording.gameEndText.VICTORY_LINES.map((line) =>
		line === "" ? undefined : { text: line, color: TEXT_COLOR },
	),
	undefined,
	undefined,
];
const VICTORY_BOUNDS = toPageBounds(VICTORY_LINES);

/** The banner's tiles, each coming in once the sweep has it half lit. */
const SweptBanner = ({
	y,
	sweep,
}: {
	readonly y: number;
	readonly sweep: Sweep;
}) =>
	React.createElement(
		Box,
		{ paddingLeft: BANNER_LEFT },
		React.createElement(
			Text,
			null,
			Array.from({ length: BANNER_CELLS }, (_, index) =>
				sweep(BANNER_LEFT + index * 2, y) >= 0.5
					? formatGlyphForTerminal(
							index % 2 === 0 ? "🧿" : "💰",
							terminalProfile,
						)
					: "  ",
			).join(""),
		),
	);

const FadingVictory = ({ progress }: { readonly progress: number }) => {
	const sweep = toSweep(progress, VICTORY_BOUNDS);
	return React.createElement(
		Box,
		{ flexDirection: "column", width: PAGE_WIDTH },
		React.createElement(SweptBanner, { y: 0, sweep }),
		React.createElement(SweptPage, {
			lines: VICTORY_LINES.slice(1, -1),
			sweep: (x, y) => sweep(x, y + 1),
		}),
		React.createElement(SweptBanner, { y: VICTORY_LINES.length - 1, sweep }),
	);
};

const saleLines = listSaleLines(wonState, wording);
/** The sale list is one left-aligned block, centered as a whole. */
const SALES_LEFT = Math.floor(
	(PAGE_WIDTH - Math.max(...saleLines.map(calculateTextWidth))) / 2,
);
const SALES_LINES: readonly (PageLine | undefined)[] = [
	{ text: wording.gameEndText.SALES_TITLE, color: TEXT_COLOR, bold: true },
	undefined,
	...saleLines.map((line) => ({
		text: line,
		color: TEXT_COLOR,
		left: SALES_LEFT,
	})),
	undefined,
	{
		text: wording.gameEndText.formatSalesTotal(wonEntry.score),
		color: HEADLINE_COLOR,
		bold: true,
	},
];
const SALES_BOUNDS = toPageBounds(SALES_LINES);

const renderPage = (mockUp: MockUp, progress: number): React.ReactNode => {
	switch (mockUp) {
		case "instant":
		case "staged":
		case "shadows":
		case "words-only":
			return React.createElement(Tombstone, {
				look: toTombstoneLook(mockUp, progress),
			});
		case "victory":
			return React.createElement(FadingVictory, { progress });
		case "sales":
			return React.createElement(SweptPage, {
				lines: SALES_LINES,
				sweep: toSweep(progress, SALES_BOUNDS),
			});
	}
};

const TICK_MS = 30;

const Demo = () => {
	const { exit } = useApp();
	const [choice, setChoice] = useState(1);
	const [speedIndex, setSpeedIndex] = useState(2);
	const [startedAt, setStartedAt] = useState(() => Date.now());
	const [now, setNow] = useState(() => Date.now());
	const current = MOCK_UPS[choice] ?? MOCK_UPS[0];
	const speed = SPEEDS[speedIndex] ?? 1;
	const durationMs = (current?.durationMs ?? 0) * speed;
	const elapsed = now - startedAt;
	const isOver = elapsed >= durationMs;
	useEffect(() => {
		if (isOver) {
			return;
		}
		const timer = setInterval(() => setNow(Date.now()), TICK_MS);
		return () => clearInterval(timer);
	}, [isOver]);
	const replay = () => {
		const at = Date.now();
		setStartedAt(at);
		setNow(at);
	};
	useInput((input, key) => {
		if (input === "q") {
			exit();
			return;
		}
		const picked = MOCK_UPS.findIndex((mockUp) => mockUp.key === input);
		if (picked >= 0) {
			setChoice(picked);
			replay();
			return;
		}
		if (key.leftArrow || key.rightArrow) {
			const step = key.rightArrow ? 1 : -1;
			setSpeedIndex(
				Math.min(SPEEDS.length - 1, Math.max(0, speedIndex + step)),
			);
			replay();
			return;
		}
		if (input === " ") {
			replay();
		}
	});
	if (current === undefined) {
		return null;
	}
	const progress = isOver ? 1 : elapsed / durationMs;
	return React.createElement(
		Box,
		{ flexDirection: "column", width: PAGE_WIDTH },
		React.createElement(
			Box,
			{
				height: DUNGEON_HEIGHT,
				width: PAGE_WIDTH,
				alignItems: "center",
				justifyContent: "center",
			},
			renderPage(current.mockUp, progress),
		),
		React.createElement(
			Text,
			{ dimColor: true },
			`[${current.key}] ${current.label}  (${Math.round(durationMs)}ms)`,
		),
		React.createElement(
			Text,
			{ dimColor: true },
			`0-5: 切り替えて再生   スペース: もう一度   ←/→: 長さ ×${speed}   q: 終了`,
		),
	);
};

render(React.createElement(Demo));
