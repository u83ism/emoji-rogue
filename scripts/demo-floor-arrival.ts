// Mock-ups of what the screen could do when the player arrives on a new
// floor, to compare on screen before one goes into the game: the floor's
// name fades in and out, then the map comes in. The status bar and log are
// the game's own; only the map's place shows the effect. Run:
//
//   npx unrun scripts/demo-floor-arrival.ts [seed]
//
// Keys: 1-4 pick the emoji beside the floor's name, a-c how the map comes in
// (either plays it), space plays it again, ←/→ change the floor number, n
// draws another map, q quits. The terminal needs the game's own size (160
// columns or more).
import { Box, render, Text, useApp, useInput } from "ink";
import React, { useEffect, useMemo, useState } from "react";
import {
	REMEMBERED_FLOOR_CELL,
	REMEMBERED_WALL_CELL,
	UNEXPLORED_CELL,
} from "../src/game/emoji/glyphs.ts";
import {
	buildDungeonGameState,
	buildFrameGrid,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../src/game/index.ts";
import type { GameState } from "../src/game/state.ts";
import {
	type Cell,
	GameScreen,
	parseTerminalProfile,
} from "../src/renderer/index.ts";
import { GameView } from "../src/shell/screens/gameView.tsx";

const terminalProfile = parseTerminalProfile(process.env.TERM_PROGRAM);
const MAP_COLUMNS = DUNGEON_WIDTH * 2;
const WALL_GLYPH = "🧱";

type Decoration = "none" | "torches" | "stairs" | "treasure";
type MapIn = "sweep" | "scatter" | "instant";

/** The emoji either side of the name, inside the frame: single code points, Unicode 6.0 (docs/emoji-policy.md). */
const DECORATIONS: readonly {
	readonly key: string;
	readonly decoration: Decoration;
	readonly label: string;
	readonly left: string;
	readonly right: string;
}[] = [
	{ key: "1", decoration: "none", label: "飾りなし", left: "", right: "" },
	{
		key: "2",
		decoration: "torches",
		label: "🔥 たいまつ",
		left: "🔥",
		right: "🔥",
	},
	{ key: "3", decoration: "stairs", label: "🔽 階段", left: "🔽", right: "🔽" },
	{
		key: "4",
		decoration: "treasure",
		label: "💎💰 宝物(タイトルのロゴと同じ)",
		left: "💎💰",
		right: "💍📜",
	},
];

const MAP_INS: readonly {
	readonly key: string;
	readonly mapIn: MapIn;
	readonly label: string;
}[] = [
	{ key: "a", mapIn: "sweep", label: "影から浮かび、左上から右下へ" },
	{ key: "b", mapIn: "scatter", label: "影から浮かび、点々と" },
	{ key: "c", mapIn: "instant", label: "すぐ出す" },
];

// The timeline, in milliseconds from arriving.
const LABEL_FADE_IN_MS = 300;
const LABEL_HOLD_MS = 800;
const LABEL_FADE_OUT_MS = 300;
const LABEL_END_MS = LABEL_FADE_IN_MS + LABEL_HOLD_MS + LABEL_FADE_OUT_MS;
const MAP_IN_MS: Readonly<Record<MapIn, number>> = {
	sweep: 700,
	scatter: 700,
	instant: 0,
};

const FULL_WIDTH_DIGITS = "０１２３４５６７８９";

/** 地下 5 階 → 「地 下 ５ 階」: full-width digits so the number sits the same size as the kanji. */
const formatFloorName = (floor: number): string =>
	[
		"地",
		"下",
		...[...String(floor)].map(
			(digit) => FULL_WIDTH_DIGITS[Number(digit)] ?? digit,
		),
		"階",
	].join(" ");

/** 0 → 1 → 0 across the name's fade in, hold and fade out. */
const calculateLabelOpacity = (elapsedMs: number): number => {
	if (elapsedMs < LABEL_FADE_IN_MS) {
		return elapsedMs / LABEL_FADE_IN_MS;
	}
	if (elapsedMs < LABEL_FADE_IN_MS + LABEL_HOLD_MS) {
		return 1;
	}
	return Math.max(0, (LABEL_END_MS - elapsedMs) / LABEL_FADE_OUT_MS);
};

/** `from` toward `to` by `amount` (0-1), both #rrggbb. */
const mixColor = (from: string, to: string, amount: number): string => {
	const channel = (hex: string, index: number): number =>
		Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
	return `#${[0, 1, 2]
		.map((index) =>
			Math.round(
				channel(from, index) +
					(channel(to, index) - channel(from, index)) * amount,
			)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
};

const BLACK = "#000000";
const LABEL_COLOR = "#f0e6d2";
const FRAME_COLOR = "#78644a"; // the title menu's frame

/** Emoji can't fade, so the decoration comes in once the name is half lit and goes as it dims. */
const DECORATION_SHOWN_FROM = 0.5;

const MapArea = ({ children }: { readonly children: React.ReactNode }) =>
	React.createElement(
		Box,
		{
			height: DUNGEON_HEIGHT,
			width: MAP_COLUMNS,
			flexDirection: "column",
			justifyContent: "center",
			alignItems: "center",
		},
		children,
	);

/** The floor's name in the title menu's double frame, `opacity` (0-1) of the way up from black. */
const buildLabel = (
	decoration: (typeof DECORATIONS)[number],
	floor: number,
	opacity: number,
): React.ReactNode => {
	const isDecorated =
		decoration.left !== "" && opacity >= DECORATION_SHOWN_FROM;
	/* a hidden decoration keeps its width (2 columns an emoji), so the name doesn't jump when it comes in */
	const toSide = (glyphs: string): string =>
		isDecorated ? glyphs : " ".repeat([...glyphs].length * 2);
	const gap = decoration.left === "" ? "" : "   ";
	return React.createElement(
		MapArea,
		null,
		React.createElement(
			Box,
			{
				borderStyle: "double",
				borderColor: mixColor(BLACK, FRAME_COLOR, opacity),
				paddingX: 4,
				paddingY: 1,
			},
			React.createElement(
				Text,
				{ bold: true, color: mixColor(BLACK, LABEL_COLOR, opacity) },
				`${toSide(decoration.left)}${gap}${formatFloorName(floor)}${gap}${toSide(decoration.right)}`,
			),
		),
	);
};

/** A fixed scatter in 0-1 per cell, so the scatter looks random yet plays the same every time. */
const toScatter = (x: number, y: number): number =>
	((((x * 73_856_093) ^ (y * 19_349_663)) >>> 0) % 1000) / 1000;

/** The cell's shadow: the colors the map remembers a seen tile in, `amount` (0-1) of the way up from black. */
const toShadowCell = (cell: Cell, amount: number): Cell => {
	if (cell === UNEXPLORED_CELL) {
		return cell;
	}
	const target =
		cell.glyph === WALL_GLYPH ? REMEMBERED_WALL_CELL : REMEMBERED_FLOOR_CELL;
	return { glyph: "　", bg: mixColor(BLACK, target.bg ?? BLACK, amount) };
};

/** The box around everything the map shows, so the sweep crosses what's there rather than the whole 80 × 24. */
interface ShownBounds {
	readonly minX: number;
	readonly minY: number;
	readonly span: number;
}

const findShownBounds = (grid: readonly (readonly Cell[])[]): ShownBounds => {
	const shown = grid.flatMap((row, y) =>
		row.flatMap((cell, x) => (cell === UNEXPLORED_CELL ? [] : [{ x, y }])),
	);
	const xs = shown.map((point) => point.x);
	const ys = shown.map((point) => point.y);
	const minX = Math.min(...xs);
	const minY = Math.min(...ys);
	return {
		minX,
		minY,
		span: Math.max(1, Math.max(...xs) - minX + (Math.max(...ys) - minY)),
	};
};

type RevealOrder = (x: number, y: number, bounds: ShownBounds) => number;

/** When (0-1, across the emoji's half of the time) each cell's emoji comes in, per way of bringing the map in. */
const REVEAL_ORDERS: Readonly<Record<MapIn, RevealOrder>> = {
	/* a diagonal line from the top-left corner to the bottom-right */
	sweep: (x, y, bounds) => (x - bounds.minX + (y - bounds.minY)) / bounds.span,
	scatter: (x, y) => toScatter(x, y),
	instant: () => 0,
};

/** The map `progress` (0-1) of the way in: the shadows brighten over the first half, then the emoji come in. */
const buildIncomingGrid = (
	mapIn: MapIn,
	grid: readonly (readonly Cell[])[],
	progress: number,
): Cell[][] => {
	const bounds = findShownBounds(grid);
	return grid.map((row, y) =>
		row.map((cell, x) => {
			if (progress < 0.5) {
				return toShadowCell(cell, progress * 2);
			}
			return REVEAL_ORDERS[mapIn](x, y, bounds) < (progress - 0.5) * 2
				? cell
				: toShadowCell(cell, 1);
		}),
	);
};

/** What the map's place shows `elapsedMs` after arriving, or undefined once the plain map is back. */
const buildMapOverlay = (
	decoration: (typeof DECORATIONS)[number],
	mapIn: MapIn,
	elapsedMs: number,
	state: GameState,
): React.ReactNode => {
	if (elapsedMs < LABEL_END_MS) {
		return buildLabel(
			decoration,
			state.floor,
			calculateLabelOpacity(elapsedMs),
		);
	}
	const mapElapsedMs = elapsedMs - LABEL_END_MS;
	if (mapElapsedMs >= MAP_IN_MS[mapIn]) {
		return undefined;
	}
	return React.createElement(GameScreen, {
		grid: buildIncomingGrid(
			mapIn,
			buildFrameGrid(state),
			mapElapsedMs / MAP_IN_MS[mapIn],
		),
		terminalProfile,
	});
};

const HELP =
	"1〜4: 札の飾り / a〜c: 地図の出し方 / Space: もう一度 / ←→: 階を変える / n: 別の地図 / q: 終わる";

const Demo = ({ firstSeed }: { readonly firstSeed: number }) => {
	const { exit } = useApp();
	const [seed, setSeed] = useState(firstSeed);
	const [floor, setFloor] = useState(1);
	const [decorationChoice, setDecorationChoice] = useState(0);
	const [mapInChoice, setMapInChoice] = useState(0);
	const [startedAt, setStartedAt] = useState(Date.now());
	const [now, setNow] = useState(Date.now());

	const decoration = DECORATIONS[decorationChoice] ?? DECORATIONS[0];
	const mapIn = MAP_INS[mapInChoice] ?? MAP_INS[0];
	const totalMs = LABEL_END_MS + MAP_IN_MS[mapIn?.mapIn ?? "instant"];

	/* the clock ticks only while the effect plays, then stops */
	useEffect(() => {
		const timer = setInterval(() => {
			const at = Date.now();
			setNow(at);
			if (at - startedAt >= totalMs) {
				clearInterval(timer);
			}
		}, 30);
		return () => clearInterval(timer);
	}, [startedAt, totalMs]);

	/* the map is built once per seed and floor, not on every tick */
	const state = useMemo((): GameState => {
		const baseState = buildDungeonGameState(
			DUNGEON_WIDTH,
			DUNGEON_HEIGHT,
			seed,
		);
		return { ...baseState, floor };
	}, [seed, floor]);

	const replay = (): void => {
		const at = Date.now();
		setStartedAt(at);
		setNow(at);
	};

	useInput((input, key) => {
		if (input === "q") {
			exit();
			return;
		}
		const pickedDecoration = DECORATIONS.findIndex(
			(choice) => choice.key === input,
		);
		if (pickedDecoration >= 0) {
			setDecorationChoice(pickedDecoration);
			replay();
			return;
		}
		const pickedMapIn = MAP_INS.findIndex((choice) => choice.key === input);
		if (pickedMapIn >= 0) {
			setMapInChoice(pickedMapIn);
			replay();
			return;
		}
		if (input === " ") {
			replay();
			return;
		}
		if (key.leftArrow || key.rightArrow) {
			setFloor((current) =>
				Math.min(26, Math.max(1, current + (key.rightArrow ? 1 : -1))),
			);
			replay();
			return;
		}
		if (input === "n") {
			setSeed((current) => current + 1);
			replay();
		}
	});

	if (decoration === undefined || mapIn === undefined) {
		return null;
	}
	return React.createElement(GameView, {
		state,
		inventory: { phase: { kind: "closed" } },
		notices: [
			{
				text: `札の飾り: ${decoration.key} ${decoration.label} / 地図: ${mapIn.key} ${mapIn.label}`,
				color: "cyan",
			},
			{ text: HELP, color: "yellow" },
		],
		mapOverlay: buildMapOverlay(
			decoration,
			mapIn.mapIn,
			now - startedAt,
			state,
		),
		mapWidth: DUNGEON_WIDTH,
		mapHeight: DUNGEON_HEIGHT,
		terminalProfile,
	});
};

render(
	React.createElement(Demo, {
		firstSeed: Number(process.argv[2] ?? Date.now()),
	}),
);
