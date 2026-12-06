// Mock-ups of what the screen could do when the player arrives on a new
// floor, to compare on screen before one goes into the game: the floor's
// name fades in and out, then the map comes in. The status bar and log are
// the game's own; only the map's place shows the effect. Run:
//
//   npx unrun scripts/demo-floor-arrival.ts [seed]
//
// Keys: 1-3 pick how the floor's name looks, a-c how the map comes in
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

type LabelStyle = "frame" | "band" | "plain";
type MapIn = "silhouette" | "dissolve" | "instant";

const LABEL_STYLES: readonly {
	readonly key: string;
	readonly style: LabelStyle;
	readonly label: string;
}[] = [
	{ key: "1", style: "frame", label: "枠で囲む" },
	{ key: "2", style: "band", label: "色の帯" },
	{ key: "3", style: "plain", label: "文字だけ" },
];

const MAP_INS: readonly {
	readonly key: string;
	readonly mapIn: MapIn;
	readonly label: string;
}[] = [
	{ key: "a", mapIn: "silhouette", label: "影から浮かぶ" },
	{ key: "b", mapIn: "dissolve", label: "点々と現れる" },
	{ key: "c", mapIn: "instant", label: "すぐ出す" },
];

// The timeline, in milliseconds from arriving.
const LABEL_FADE_IN_MS = 300;
const LABEL_HOLD_MS = 800;
const LABEL_FADE_OUT_MS = 300;
const LABEL_END_MS = LABEL_FADE_IN_MS + LABEL_HOLD_MS + LABEL_FADE_OUT_MS;
const MAP_IN_MS: Readonly<Record<MapIn, number>> = {
	silhouette: 700,
	dissolve: 500,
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
const BAND_COLOR = "#2a2238";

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

const buildLabel = (
	style: LabelStyle,
	floor: number,
	opacity: number,
): React.ReactNode => {
	const textColor = mixColor(BLACK, LABEL_COLOR, opacity);
	switch (style) {
		case "frame":
			return React.createElement(
				MapArea,
				null,
				React.createElement(
					Box,
					{
						borderStyle: "double",
						borderColor: mixColor(BLACK, FRAME_COLOR, opacity),
						paddingX: 6,
						paddingY: 1,
					},
					React.createElement(
						Text,
						{ bold: true, color: textColor },
						formatFloorName(floor),
					),
				),
			);
		case "band": {
			const background = mixColor(BLACK, BAND_COLOR, opacity);
			const name = formatFloorName(floor);
			/* each character of the name is full-width: two columns, known by construction */
			const nameColumns =
				[...name].filter((char) => char !== " ").length * 2 +
				[...name].filter((char) => char === " ").length;
			const sidePad = " ".repeat((MAP_COLUMNS - nameColumns) / 2);
			const blankRow = React.createElement(
				Text,
				{ backgroundColor: background },
				" ".repeat(MAP_COLUMNS),
			);
			return React.createElement(
				MapArea,
				null,
				blankRow,
				React.createElement(
					Text,
					{ bold: true, color: textColor, backgroundColor: background },
					`${sidePad}${name}${" ".repeat(MAP_COLUMNS - nameColumns - sidePad.length)}`,
				),
				blankRow,
			);
		}
		case "plain":
			return React.createElement(
				MapArea,
				null,
				React.createElement(
					Text,
					{ bold: true, color: textColor },
					formatFloorName(floor),
				),
			);
	}
};

/** A fixed scatter in 0-1 per cell, so the dissolve looks random yet plays the same every time. */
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

type IncomingCell = (
	cell: Cell,
	x: number,
	y: number,
	progress: number,
) => Cell;

/** One cell of the map `progress` (0-1) of the way in, per way of bringing it in. */
const INCOMING_CELLS: Readonly<Record<MapIn, IncomingCell>> = {
	/* the shadows brighten over the first half, then the emoji come in scattered */
	silhouette: (cell, x, y, progress) => {
		if (progress < 0.5) {
			return toShadowCell(cell, progress * 2);
		}
		return toScatter(x, y) < (progress - 0.5) * 2
			? cell
			: toShadowCell(cell, 1);
	},
	dissolve: (cell, x, y, progress) =>
		toScatter(x, y) < progress ? cell : UNEXPLORED_CELL,
	instant: (cell) => cell,
};

/** The map `progress` (0-1) of the way in. */
const buildIncomingGrid = (
	mapIn: MapIn,
	grid: readonly (readonly Cell[])[],
	progress: number,
): Cell[][] =>
	grid.map((row, y) =>
		row.map((cell, x) => INCOMING_CELLS[mapIn](cell, x, y, progress)),
	);

/** What the map's place shows `elapsedMs` after arriving, or undefined once the plain map is back. */
const buildMapOverlay = (
	labelStyle: LabelStyle,
	mapIn: MapIn,
	elapsedMs: number,
	state: GameState,
): React.ReactNode => {
	if (elapsedMs < LABEL_END_MS) {
		return buildLabel(
			labelStyle,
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
	"1〜3: 札の見た目 / a〜c: 地図の出し方 / Space: もう一度 / ←→: 階を変える / n: 別の地図 / q: 終わる";

const Demo = ({ firstSeed }: { readonly firstSeed: number }) => {
	const { exit } = useApp();
	const [seed, setSeed] = useState(firstSeed);
	const [floor, setFloor] = useState(1);
	const [labelChoice, setLabelChoice] = useState(0);
	const [mapInChoice, setMapInChoice] = useState(0);
	const [startedAt, setStartedAt] = useState(Date.now());
	const [now, setNow] = useState(Date.now());

	const labelStyle = LABEL_STYLES[labelChoice] ?? LABEL_STYLES[0];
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
		const pickedLabel = LABEL_STYLES.findIndex(
			(choice) => choice.key === input,
		);
		if (pickedLabel >= 0) {
			setLabelChoice(pickedLabel);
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

	if (labelStyle === undefined || mapIn === undefined) {
		return null;
	}
	return React.createElement(GameView, {
		state,
		inventory: { phase: { kind: "closed" } },
		notices: [
			{
				text: `札: ${labelStyle.key} ${labelStyle.label} / 地図: ${mapIn.key} ${mapIn.label}`,
				color: "cyan",
			},
			{ text: HELP, color: "yellow" },
		],
		mapOverlay: buildMapOverlay(
			labelStyle.style,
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
