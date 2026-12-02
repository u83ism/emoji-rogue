// Manual smoke test for the Ink renderer: builds a real first floor and
// prints its map once via GameScreen, as the game draws it at turn one. Run:
//
//   npx unrun scripts/demo-renderer.ts [seed]
//
// Visually confirm in your actual terminal (Windows Terminal, etc.) that the
// emoji tiles line up into a clean rectangular grid with no column drift.
import { render } from "ink";
import React from "react";
import {
	buildDungeonGameState,
	buildFrameGrid,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../src/game/index.js";
import { GameScreen, parseTerminalProfile } from "../src/renderer/index.js";

const seed = Number(process.argv[2] ?? Date.now());
const state = buildDungeonGameState(DUNGEON_WIDTH, DUNGEON_HEIGHT, seed);

render(
	React.createElement(GameScreen, {
		grid: buildFrameGrid(state),
		terminalProfile: parseTerminalProfile(process.env.TERM_PROGRAM),
	}),
);
