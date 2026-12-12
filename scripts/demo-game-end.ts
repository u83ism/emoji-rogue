// Manual smoke test for the pages a finished run ends on: the tombstone, the
// quit notice, then a win's congratulations and its sale list (a pack big
// enough to need the second column). Any key turns the page; past the last
// it exits. Run:
//
//   npx unrun scripts/demo-game-end.ts [seed]
//
// Visually confirm in your actual terminal (Windows Terminal, VS Code's,
// etc.) that each page sits centered in the 160 × 24 page and the emoji
// rows line up — no edge drifting from the rest. The terminal needs the
// game's own size (160 columns or more).
import { render, useApp, useInput } from "ink";
import React, { useState } from "react";
import { INVENTORY_CAPACITY } from "../src/game/balance.ts";
import { POTION_KIND_VALUES, SCROLL_KIND_VALUES } from "../src/game/events.ts";
import {
	buildDungeonGameState,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
} from "../src/game/index.ts";
import type { GameState, HeldItem } from "../src/game/state.ts";
import { parseTerminalProfile } from "../src/renderer/index.ts";
import { JA_WORDING } from "../src/shell/i18n/wording.ts";
import {
	buildRankingEntry,
	type RankingEntry,
} from "../src/shell/ranking/ranking.ts";
import type { GameEndPage } from "../src/shell/screens/gameEnd/gameEndSteps.ts";
import { GameEndView } from "../src/shell/screens/gameEnd/gameEndView.tsx";
import { useReveal } from "../src/shell/screens/gameEnd/useReveal.ts";

const seed = Number(process.argv[2] ?? Date.now());
const baseState = buildDungeonGameState(DUNGEON_WIDTH, DUNGEON_HEIGHT, seed);
const terminalProfile = parseTerminalProfile(process.env.TERM_PROGRAM);

/** Potions and scrolls filling the pack to capacity, so the sale list runs into its second column. */
const extraItems: readonly HeldItem[] = [
	...POTION_KIND_VALUES,
	...SCROLL_KIND_VALUES,
]
	.slice(0, INVENTORY_CAPACITY - baseState.inventory.length)
	.map((kind, index) => ({ itemId: 10_000 + index, kind }));

const wonState: GameState = {
	...baseState,
	playerName: "ゆうやみ",
	status: "won",
	hasAmulet: true,
	goldCollected: 2345,
	inventory: [...baseState.inventory, ...extraItems],
};

const endedAt = Date.now();
const killedEntry: RankingEntry = {
	score: 1234,
	playerName: "ゆうやみ",
	outcome: "killed",
	floor: 12,
	deathCause: "hunger",
	endedAt,
};
const quitEntry: RankingEntry = { ...killedEntry, outcome: "quit" };
const wonEntry = buildRankingEntry(wonState, endedAt);

const PAGES: readonly {
	readonly page: GameEndPage;
	readonly entry: RankingEntry | undefined;
}[] = [
	{ page: "tombstone", entry: killedEntry },
	{ page: "quit", entry: quitEntry },
	{ page: "victory", entry: wonEntry },
	{ page: "sales", entry: wonEntry },
];

const Demo = () => {
	const { exit } = useApp();
	const [index, setIndex] = useState(0);
	const reveal = useReveal({ key: String(index), durationMs: 1500 });
	useInput(() => {
		if (index + 1 >= PAGES.length) {
			exit();
			return;
		}
		setIndex(index + 1);
	});
	const current = PAGES[index];
	return current === undefined
		? null
		: React.createElement(GameEndView, {
				wording: JA_WORDING,
				page: current.page,
				isLastPage: index + 1 >= PAGES.length,
				entry: current.entry,
				state: wonState,
				width: DUNGEON_WIDTH * 2,
				height: DUNGEON_HEIGHT,
				terminalProfile,
				revealProgress: reveal.progress,
			});
};

render(React.createElement(Demo));
