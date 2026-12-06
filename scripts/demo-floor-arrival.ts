// Mock-ups of what the screen could do when the player arrives on a new
// floor, to compare on screen before one goes into the game. The status bar
// and log are the game's own; only the map's place shows the effect. Run:
//
//   npx unrun scripts/demo-floor-arrival.ts [seed]
//
// Keys: 1-4 pick a mock-up and play it, space plays it again, ←/→ change
// the floor number, n draws another map, q quits. The terminal needs the
// game's own size (160 columns or more).
import { Box, render, Text, useApp, useInput } from "ink";
import React, { useEffect, useMemo, useState } from "react";
import { UNEXPLORED_CELL } from "../src/game/emoji/glyphs.ts";
import {
	buildDungeonGameState,
	buildFrameGrid,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../src/game/index.ts";
import type { GameState } from "../src/game/state.ts";
import {
	type Cell,
	formatGlyphForTerminal,
	GameScreen,
	parseTerminalProfile,
} from "../src/renderer/index.ts";
import { GameView } from "../src/shell/screens/gameView.tsx";

const terminalProfile = parseTerminalProfile(process.env.TERM_PROGRAM);
const MAP_COLUMNS = DUNGEON_WIDTH * 2;

type MockUp = "card" | "big-digits" | "wipe" | "spread";

const MOCK_UPS: readonly {
	readonly key: string;
	readonly mockUp: MockUp;
	readonly label: string;
	readonly durationMs: number;
}[] = [
	{
		key: "1",
		mockUp: "card",
		label: "札(暗い画面に階の名前)",
		durationMs: 1200,
	},
	{
		key: "2",
		mockUp: "big-digits",
		label: "大きな数字(絵文字で描く)",
		durationMs: 1400,
	},
	{ key: "3", mockUp: "wipe", label: "上から順に地図を現す", durationMs: 600 },
	{ key: "4", mockUp: "spread", label: "冒険者から広がる", durationMs: 700 },
];

const formatFloorName = (floor: number): string => `地下 ${floor} 階`;

// ── 2: digits drawn in tiles, like the title logo ──

const DIGIT_SHAPES: readonly (readonly string[])[] = [
	["###", "#.#", "#.#", "#.#", "###"],
	[".#.", "##.", ".#.", ".#.", "###"],
	["###", "..#", "###", "#..", "###"],
	["###", "..#", "###", "..#", "###"],
	["#.#", "#.#", "###", "..#", "..#"],
	["###", "#..", "###", "..#", "###"],
	["###", "#..", "###", "#.#", "###"],
	["###", "..#", "..#", "..#", "..#"],
	["###", "#.#", "###", "#.#", "###"],
	["###", "#.#", "###", "..#", "###"],
];

const DIGIT_GLYPH = "🧱";
const DIGIT_HEIGHT = 5;

/** The floor number in tiles with 地下 … 階 beside its middle row, each row padded by hand to the map's width (no runtime width measurement). */
const buildBigDigitRows = (floor: number): readonly string[] => {
	const digits = [...String(floor)].map(
		(digit) => DIGIT_SHAPES[Number(digit)] ?? [],
	);
	const tile = formatGlyphForTerminal(DIGIT_GLYPH, terminalProfile);
	const digitCells = digits.length * 3 + (digits.length - 1);
	/* 地下 and 階 are full-width (2 columns a character), plus a 2-column gap each side */
	const sideColumns = 4 + 2;
	const totalColumns = sideColumns + digitCells * 2 + 2 + 2;
	const leftPad = " ".repeat(Math.max(0, (MAP_COLUMNS - totalColumns) / 2));
	return Array.from({ length: DIGIT_HEIGHT }, (_, row) => {
		const body = digits
			.map((shape) =>
				[...(shape[row] ?? "")]
					.map((mark) => (mark === "#" ? tile : "  "))
					.join(""),
			)
			.join("  ");
		const isMiddle = row === Math.floor(DIGIT_HEIGHT / 2);
		return `${leftPad}${isMiddle ? "地下" : "    "}  ${body}  ${isMiddle ? "階" : "  "}`;
	});
};

// ── 3 and 4: the map, revealed cell by cell ──

const withHiddenCells = (
	grid: readonly (readonly Cell[])[],
	isShown: (x: number, y: number) => boolean,
): Cell[][] =>
	grid.map((row, y) =>
		row.map((cell, x) => (isShown(x, y) ? cell : UNEXPLORED_CELL)),
	);

const MapArea = ({ children }: { readonly children: React.ReactNode }) =>
	React.createElement(
		Box,
		{
			height: DUNGEON_HEIGHT,
			width: MAP_COLUMNS,
			flexDirection: "column",
			justifyContent: "center",
		},
		children,
	);

/** What the map's place shows `elapsedMs` into `mockUp`, or undefined once the plain map is back. */
const buildMapOverlay = (
	mockUp: MockUp,
	elapsedMs: number,
	durationMs: number,
	state: GameState,
): React.ReactNode => {
	if (elapsedMs >= durationMs) {
		return undefined;
	}
	const progress = elapsedMs / durationMs;
	switch (mockUp) {
		case "card":
			return React.createElement(
				MapArea,
				null,
				React.createElement(
					Box,
					{ justifyContent: "center", width: MAP_COLUMNS },
					React.createElement(
						Text,
						{ bold: true },
						formatFloorName(state.floor),
					),
				),
			);
		case "big-digits":
			return React.createElement(
				MapArea,
				null,
				...buildBigDigitRows(state.floor).map((row, index) =>
					React.createElement(Text, { key: index }, row),
				),
			);
		case "wipe": {
			const shownRows = Math.ceil(progress * DUNGEON_HEIGHT);
			return React.createElement(GameScreen, {
				grid: withHiddenCells(buildFrameGrid(state), (_, y) => y < shownRows),
				terminalProfile,
			});
		}
		case "spread": {
			const reach = progress * Math.hypot(DUNGEON_WIDTH, DUNGEON_HEIGHT);
			return React.createElement(GameScreen, {
				grid: withHiddenCells(
					buildFrameGrid(state),
					(x, y) => Math.hypot(x - state.player.x, y - state.player.y) <= reach,
				),
				terminalProfile,
			});
		}
	}
};

const HELP =
	"1〜4: 案を選んで再生 / Space: もう一度 / ←→: 階を変える / n: 別の地図 / q: 終わる";

const Demo = ({ firstSeed }: { readonly firstSeed: number }) => {
	const { exit } = useApp();
	const [seed, setSeed] = useState(firstSeed);
	const [floor, setFloor] = useState(1);
	const [choice, setChoice] = useState(0);
	const [startedAt, setStartedAt] = useState(Date.now());
	const [now, setNow] = useState(Date.now());

	const current = MOCK_UPS[choice] ?? MOCK_UPS[0];
	const durationMs = current?.durationMs ?? 0;

	/* the clock ticks only while a mock-up plays, then stops */
	useEffect(() => {
		const timer = setInterval(() => {
			const at = Date.now();
			setNow(at);
			if (at - startedAt >= durationMs) {
				clearInterval(timer);
			}
		}, 30);
		return () => clearInterval(timer);
	}, [startedAt, durationMs]);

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
		const picked = MOCK_UPS.findIndex((mockUp) => mockUp.key === input);
		if (picked >= 0) {
			setChoice(picked);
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

	if (current === undefined) {
		return null;
	}
	const elapsedMs = now - startedAt;
	const isPlaying = elapsedMs < current.durationMs;
	return React.createElement(GameView, {
		state,
		inventory: { phase: { kind: "closed" } },
		notices: [
			...(isPlaying &&
			(current.mockUp === "wipe" || current.mockUp === "spread")
				? [{ text: formatFloorName(floor), color: "cyan" as const }]
				: []),
			{ text: `案${current.key}: ${current.label}`, color: "cyan" },
			{ text: HELP, color: "yellow" },
		],
		mapOverlay: buildMapOverlay(
			current.mockUp,
			elapsedMs,
			current.durationMs,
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
