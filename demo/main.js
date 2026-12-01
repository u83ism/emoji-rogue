// Browser shell for emoji-rogue. Imports the built game layer directly —
// no bundler, no build step of its own (see docs/tasks/game-history.md milestone 17).
// Deliberately does not wire quit (no process to exit). Save is the CLI's
// suspend-save on `S`, kept in localStorage instead of a file — like
// original Rogue 5.4, there is no per-turn autosave.
import {
	AMULET_FLOOR,
	advanceTurn,
	asksZapDirection,
	BLINDNESS_GLYPH,
	BROWSER_GAME_SAVED_MESSAGE,
	buildDungeonGameState,
	buildFrameGrid,
	buildSaveFileContent,
	CONFUSION_GLYPH,
	calculatePlayerDefense,
	canThrowItem,
	DETECT_MONSTER_GLYPH,
	DUNGEON_HEIGHT,
	DUNGEON_WIDTH,
	filterScrollTargets,
	formatEvent,
	formatHeldItemLabel,
	formatInventoryTitle,
	formatPlayerStrength,
	HALLUCINATION_GLYPH,
	INVENTORY_EMPTY_MESSAGE,
	ITEM_TARGET_PROMPT,
	LEVITATION_GLYPH,
	PARALYSIS_GLYPH,
	PLAYER_HUNGER_WARNING_THRESHOLD,
	PLAYER_WEAK_THRESHOLD,
	parseSaveFileContent,
	resolveItemVerbPrompt,
	resolveStairsHint,
	SAVE_LOAD_WARNING_MESSAGE,
	THROW_DIRECTION_PROMPT,
	toDirectedAction,
	toInventoryLetter,
	toItemVerbAction,
	toSelectedHeldItem,
	toTargetedUseAction,
	ZAP_DIRECTION_PROMPT,
} from "../dist/game/index.mjs";

const WIDTH = DUNGEON_WIDTH;
const HEIGHT = DUNGEON_HEIGHT;
const LOG_LINE_COUNT = 3;
const LOW_HP_THRESHOLD = 3;

const KEY_TO_DIRECTION = {
	ArrowUp: "north",
	k: "north",
	ArrowDown: "south",
	j: "south",
	ArrowLeft: "west",
	h: "west",
	ArrowRight: "east",
	l: "east",
	y: "northwest",
	u: "northeast",
	b: "southwest",
	n: "southeast",
	/* the number pad: its digits with NumLock on, Home/PageUp/End/PageDown with it off */
	8: "north",
	2: "south",
	4: "west",
	6: "east",
	7: "northwest",
	9: "northeast",
	1: "southwest",
	3: "southeast",
	Home: "northwest",
	PageUp: "northeast",
	End: "southwest",
	PageDown: "southeast",
};

const toAction = (key) => {
	const direction = KEY_TO_DIRECTION[key];
	if (direction !== undefined) {
		return { type: "move", payload: { direction } };
	}
	if (key === "." || key === " ") {
		return { type: "wait" };
	}
	if (key === "s") {
		return { type: "search" };
	}
	if (key === "S") {
		return { type: "save" };
	}
	if (key === ">") {
		return { type: "descend" };
	}
	if (key === "<") {
		return { type: "ascend" };
	}
	return undefined;
};

const readSeedFromUrl = () => {
	const requested = Number(new URLSearchParams(location.search).get("seed"));
	return Number.isFinite(requested) && requested > 0 ? requested : Date.now();
};

const SAVE_STORAGE_KEY = "emoji-rogue-save";

/**
 * Read and consume the one save slot from localStorage — same "resumes
 * exactly once" semantics as the CLI's saveFile.ts (roguelike suspend
 * convention: a save must not survive the run it resumed). Distinguishes
 * "no save" from "a save existed but failed to parse" so the caller can
 * warn instead of failing silently, mirroring src/shell/saveFile.ts's
 * LoadSaveOutcome.
 */
const loadSavedState = () => {
	const content = localStorage.getItem(SAVE_STORAGE_KEY);
	if (content === null) {
		return { kind: "none" };
	}
	localStorage.removeItem(SAVE_STORAGE_KEY);
	const parsed = parseSaveFileContent(content);
	return parsed.ok
		? { kind: "loaded", state: parsed.value }
		: { kind: "corrupted" };
};

/**
 * Write the suspend save once `S` has marked the run "suspended" — the same
 * moment the CLI writes its file (main.tsx). The slot records an
 * in-progress run, ready to resume, so its status goes back to "playing".
 */
const persistSaveState = (currentState) => {
	if (currentState.status === "suspended") {
		localStorage.setItem(
			SAVE_STORAGE_KEY,
			buildSaveFileContent({ ...currentState, status: "playing" }),
		);
	}
};

const savedOutcome = loadSavedState();
const seed = savedOutcome.kind === "loaded" ? undefined : readSeedFromUrl();
let state =
	savedOutcome.kind === "loaded"
		? savedOutcome.state
		: buildDungeonGameState(WIDTH, HEIGHT, seed);
let isInventoryOpen = false;
/* The row picked inside the overlay, awaiting its use/drop verb — display
 * state like isInventoryOpen, reset whenever the overlay closes. */
let selectedItem;
/* Set only for a targeted scroll (enchant-weapon, enchant-armor,
 * protect-armor) once "use" is pressed on it — the shell then shows a
 * second, filtered row list (filterScrollTargets) instead of dispatching
 * immediately. Also display state, same lifetime as selectedItem. */
let pendingTargetFor;
/* The weapon picked to throw, waiting for a direction key. */
let pendingDirectionFor;
let showSaveLoadWarning = savedOutcome.kind === "corrupted";

const mapElement = document.getElementById("map");
const statusElement = document.getElementById("status");
const logElement = document.getElementById("log");
const inventoryElement = document.getElementById("inventory");
const warningElement = document.getElementById("warning");
const seedElement = document.getElementById("seed");
const manualElement = document.getElementById("manual");

/* The key table remembers whether the viewer folded it away — a per-viewer
 * convenience, so storage failures (private windows) just keep it open. */
const MANUAL_STORAGE_KEY = "emoji-rogue-manual-closed";
try {
	if (localStorage.getItem(MANUAL_STORAGE_KEY) === "1") {
		manualElement.open = false;
	}
} catch {
	/* storage unavailable — leave the table open */
}
manualElement.addEventListener("toggle", () => {
	try {
		localStorage.setItem(MANUAL_STORAGE_KEY, manualElement.open ? "0" : "1");
	} catch {
		/* storage unavailable — the choice lasts only this visit */
	}
	/* a focused <summary> would take the next Space/Enter as another toggle */
	document.activeElement?.blur();
});

const renderMap = () => {
	/* the inventory panel replaces the map while open — same exclusivity as the CLI (milestone 70) */
	mapElement.hidden = isInventoryOpen;
	const grid = buildFrameGrid(state);
	mapElement.style.gridTemplateColumns = `repeat(${state.width}, 1.4em)`;
	mapElement.style.setProperty("--columns", String(state.width));
	mapElement.textContent = "";
	for (const row of grid) {
		for (const cell of row) {
			const cellElement = document.createElement("span");
			cellElement.className = "cell";
			cellElement.textContent = cell.glyph;
			if (cell.bg !== undefined) {
				cellElement.style.backgroundColor = cell.bg;
			}
			mapElement.appendChild(cellElement);
		}
	}
};

// Same chip-per-status table as the CLI's statusBar.tsx — adding a status is
// one entry here too. Glyphs are imported from the shared game core (see
// glyphs.js) so the two never drift; only color/label stay per-shell.
const STATUS_CHIPS = [
	{
		label: "混乱中",
		glyph: CONFUSION_GLYPH,
		color: "#f6f",
		remaining: (s) => s.confusedTurnsRemaining,
	},
	{
		label: "浮遊中",
		glyph: LEVITATION_GLYPH,
		color: "#6ff",
		remaining: (s) => s.levitationTurnsRemaining,
	},
	{
		label: "盲目",
		glyph: BLINDNESS_GLYPH,
		color: "#999",
		remaining: (s) => s.blindTurnsRemaining,
	},
	{
		label: "麻痺",
		glyph: PARALYSIS_GLYPH,
		color: "#f66",
		remaining: (s) => s.paralyzedTurnsRemaining,
	},
	{
		label: "索敵中",
		glyph: DETECT_MONSTER_GLYPH,
		color: "#6f6",
		remaining: (s) => s.detectMonstersTurnsRemaining,
	},
	{
		label: "幻覚中",
		glyph: HALLUCINATION_GLYPH,
		color: "#f6c",
		remaining: (s) => s.hallucinatingTurnsRemaining,
	},
];

const appendStatusSegment = (text, color) => {
	const segment = document.createElement("span");
	segment.textContent = text;
	if (color !== undefined) {
		segment.style.color = color;
	}
	statusElement.appendChild(segment);
};

// Mirrors the CLI status bar (statusBar.tsx): floor, level, HP, food, attack
// and defense, gold, then one chip per active temporary status.
const renderStatus = () => {
	statusElement.textContent = "";
	appendStatusSegment(`${state.floor}F (アミュレット ${AMULET_FLOOR}F〜) `);
	appendStatusSegment(`Lv.${state.playerLevel} `, "#69f");
	appendStatusSegment(
		`💓 ${state.playerHp}/${state.playerMaxHp}`,
		state.playerHp <= LOW_HP_THRESHOLD ? "#f66" : "#6f6",
	);
	appendStatusSegment(
		` 🍖 ${Math.max(0, state.playerFood)}`,
		state.playerFood <= 0
			? "#f66"
			: state.playerFood <= PLAYER_WEAK_THRESHOLD
				? "#f96"
				: state.playerFood <= PLAYER_HUNGER_WARNING_THRESHOLD
					? "#ff6"
					: undefined,
	);
	appendStatusSegment(
		` 💪 ${formatPlayerStrength(state)} 🦺 ${calculatePlayerDefense(state.inventory)}`,
	);
	appendStatusSegment(` 💰 ${state.goldCollected}`, "#fd6");
	for (const chip of STATUS_CHIPS) {
		const remaining = chip.remaining(state);
		if (remaining > 0) {
			appendStatusSegment(` ${chip.glyph} (${remaining})`, chip.color);
		}
	}
};

const renderLog = () => {
	logElement.textContent = "";
	for (const event of state.events.slice(-LOG_LINE_COUNT)) {
		const line = document.createElement("div");
		line.textContent = formatEvent(
			event,
			state.identifiedItemKinds,
			state.appearances,
		);
		if (event.type === "player-died") {
			line.className = "log-died";
		} else if (event.type === "game-won") {
			line.className = "log-won";
		}
		logElement.appendChild(line);
	}
	const stairsHint = resolveStairsHint(state);
	if (stairsHint !== undefined) {
		const hint = document.createElement("div");
		hint.className = "log-hint";
		hint.textContent = stairsHint;
		logElement.appendChild(hint);
	}
	if (state.status === "suspended") {
		const saved = document.createElement("div");
		saved.className = "log-saved";
		saved.textContent = BROWSER_GAME_SAVED_MESSAGE;
		logElement.appendChild(saved);
	}
};

const appendHeldItemRow = (item, index) => {
	const row = document.createElement("div");
	row.textContent = `${toInventoryLetter(index)}) ${formatHeldItemLabel(item, state.identifiedItemKinds, state.appearances, state.knownItemIds)}`;
	inventoryElement.appendChild(row);
};

const renderInventory = () => {
	inventoryElement.hidden = !isInventoryOpen;
	if (!isInventoryOpen) {
		return;
	}
	inventoryElement.textContent = "";
	if (pendingDirectionFor !== undefined) {
		const prompt = document.createElement("div");
		prompt.textContent = asksZapDirection(pendingDirectionFor)
			? ZAP_DIRECTION_PROMPT
			: THROW_DIRECTION_PROMPT;
		inventoryElement.appendChild(prompt);
		return;
	}
	if (pendingTargetFor !== undefined) {
		const prompt = document.createElement("div");
		prompt.textContent = ITEM_TARGET_PROMPT;
		inventoryElement.appendChild(prompt);
		(filterScrollTargets(pendingTargetFor.kind, state.inventory) ?? []).forEach(
			appendHeldItemRow,
		);
		return;
	}
	const title = document.createElement("div");
	title.textContent = formatInventoryTitle(state.inventory.length);
	inventoryElement.appendChild(title);
	if (selectedItem !== undefined) {
		const selected = document.createElement("div");
		selected.textContent = formatHeldItemLabel(
			selectedItem,
			state.identifiedItemKinds,
			state.appearances,
			state.knownItemIds,
		);
		inventoryElement.appendChild(selected);
		const prompt = document.createElement("div");
		prompt.textContent = resolveItemVerbPrompt(selectedItem);
		inventoryElement.appendChild(prompt);
		return;
	}
	if (state.inventory.length === 0) {
		const empty = document.createElement("div");
		empty.textContent = INVENTORY_EMPTY_MESSAGE;
		inventoryElement.appendChild(empty);
		return;
	}
	state.inventory.forEach(appendHeldItemRow);
};

const render = () => {
	renderMap();
	renderStatus();
	renderLog();
	renderInventory();
	warningElement.hidden = !showSaveLoadWarning;
	warningElement.textContent = showSaveLoadWarning
		? SAVE_LOAD_WARNING_MESSAGE
		: "";
	seedElement.textContent =
		seed === undefined ? "再開したセーブデータ" : `seed: ${seed}`;
};

const closeInventory = () => {
	isInventoryOpen = false;
	selectedItem = undefined;
	pendingTargetFor = undefined;
	pendingDirectionFor = undefined;
};

window.addEventListener("keydown", (event) => {
	/* the CLI exits here; the page stays put, so it just stops taking keys */
	if (state.status === "suspended") {
		return;
	}
	if (isInventoryOpen) {
		if (pendingDirectionFor !== undefined) {
			const direction = KEY_TO_DIRECTION[event.key];
			if (event.key === "Escape") {
				closeInventory();
			} else if (direction !== undefined) {
				const action = toDirectedAction(pendingDirectionFor, direction);
				closeInventory();
				state = advanceTurn(state, action);
				persistSaveState(state);
			}
			render();
			return;
		}
		if (pendingTargetFor !== undefined) {
			if (event.key === "Escape") {
				closeInventory();
				render();
				return;
			}
			const candidates =
				filterScrollTargets(pendingTargetFor.kind, state.inventory) ?? [];
			const target = toSelectedHeldItem(event.key, candidates);
			if (target !== undefined) {
				const action = toTargetedUseAction(pendingTargetFor, target);
				closeInventory();
				state = advanceTurn(state, action);
				persistSaveState(state);
			}
			render();
			return;
		}
		if (selectedItem !== undefined) {
			if (event.key === "Escape") {
				closeInventory();
				render();
				return;
			}
			const candidates = filterScrollTargets(
				selectedItem.kind,
				state.inventory,
			);
			if (
				event.key === "u" &&
				candidates !== undefined &&
				candidates.length > 0
			) {
				pendingTargetFor = selectedItem;
				render();
				return;
			}
			if (
				(event.key === "t" && canThrowItem(selectedItem)) ||
				(event.key === "u" && asksZapDirection(selectedItem))
			) {
				pendingDirectionFor = selectedItem;
				render();
				return;
			}
			const action = toItemVerbAction(event.key, selectedItem);
			if (action !== undefined) {
				closeInventory();
				state = advanceTurn(state, action);
				persistSaveState(state);
			}
			render();
			return;
		}
		if (event.key === "Escape") {
			closeInventory();
			render();
			return;
		}
		const item = toSelectedHeldItem(event.key, state.inventory);
		if (item !== undefined) {
			selectedItem = item;
			render();
		}
		return;
	}
	if (event.key === "i") {
		if (state.status === "playing") {
			isInventoryOpen = true;
			render();
		}
		return;
	}
	const action = toAction(event.key);
	if (action === undefined) {
		return;
	}
	event.preventDefault();
	showSaveLoadWarning = false;
	state = advanceTurn(state, action);
	persistSaveState(state);
	render();
});

render();
