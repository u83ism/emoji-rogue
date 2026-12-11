// Writes a save file of the current SAVE_FORMAT_VERSION into
// src/game/format/fixtures/, for saveFormat.test.ts's promise that every
// save from 1.0.0 on still loads (decided 2026-12-09). Run once each time
// SAVE_FORMAT_VERSION goes up — after writing the conversion from the
// previous format — and commit the file. It never overwrites one: a
// released fixture is what a player's file of that format looked like, and
// changing it would hide the very break it is there to catch. Only a format
// not yet released (one main does not have) may still change: delete its
// fixture and run this again. Run:
//
//   npx unrun scripts/create-save-fixture.ts
//
// The run is the explore-everything bot's (src/bot/) on a fixed seed, cut
// off while alive, so the save holds a lived-in state: items, identified
// kinds, enemies met, a floor or two down. One unidentified kind held at
// the end is given a nickname (the bot never names anything), so the save
// holds that too.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { buildInitialBotMemory, decideAction } from "../src/bot/index.ts";
import { SAVE_FORMAT_VERSION } from "../src/game/format/saveFormat.ts";
import {
	buildDungeonGameState,
	buildSaveFileContent,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
	deriveNextTurnState,
} from "../src/game/index.ts";
import { canNicknameItem } from "../src/game/items/nicknames.ts";
import type { Action } from "../src/game/state.ts";

const SEED = 20261209;
const TURNS = 600;
const FIXTURE_DIRECTORY = "src/game/format/fixtures";
const fixturePath = `${FIXTURE_DIRECTORY}/save-format-${SAVE_FORMAT_VERSION}.json`;

if (existsSync(fixturePath)) {
	console.error(`${fixturePath} already exists; a fixture is never rewritten.`);
	process.exit(1);
}

let state = buildDungeonGameState(DUNGEON_WIDTH, DUNGEON_HEIGHT, SEED);
let memory = buildInitialBotMemory();
const actions: Action[] = [];
for (let turn = 0; turn < TURNS && state.status === "playing"; turn++) {
	const decision = decideAction(state, memory);
	const next = deriveNextTurnState(state, decision.action);
	if (next.status !== "playing") {
		break; /* stop one turn short of the end: a save is of a run still going */
	}
	memory = decision.memory;
	state = next;
	actions.push(decision.action);
}

const unidentified = state.inventory.find((item) =>
	canNicknameItem(item, state.identifiedItemKinds),
);
if (unidentified !== undefined) {
	const naming: Action = {
		type: "name-item",
		payload: { itemId: unidentified.itemId, nickname: "たぶん回復" },
	};
	state = deriveNextTurnState(state, naming);
	actions.push(naming);
}

const content = buildSaveFileContent({
	state,
	replay: {
		width: DUNGEON_WIDTH,
		height: DUNGEON_HEIGHT,
		seed: SEED,
		actions,
	},
});
mkdirSync(FIXTURE_DIRECTORY, { recursive: true });
/* exactly as the game writes a save; biome.json leaves fixtures/ unformatted */
writeFileSync(fixturePath, content);
console.log(
	`${fixturePath}: floor ${state.floor}, ${actions.length} turns, ${state.inventory.length} items held, ${state.itemNicknames.length} nicknamed`,
);
