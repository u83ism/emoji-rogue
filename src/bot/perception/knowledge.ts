import {
	type GameEvent,
	IDENTIFIABLE_ITEM_KINDS,
	type ItemKind,
	isWandKind,
} from "../../game/events.ts";
import { calculateArmorClass } from "../../game/items/equipment/equipmentStats.ts";
import type {
	Action,
	GameState,
	HeldItem,
	Position,
} from "../../game/state.ts";
import { computePlayerVisiblePoints } from "../../game/vision.ts";
import { encodePointKey } from "../../pointkey.ts";
import { deriveSeenEnemies, type SeenEnemy } from "./enemySightings.ts";

export type { SeenEnemy } from "./enemySightings.ts";

/** What lies on a remembered tile: something to pick up, or gold. */
export type LootKind = "item" | "gold";

/** Everything the bot has seen on the current floor — rebuilt from scratch on every new floor. */
export interface BotKnowledge {
	readonly floor: number;
	/** Every tile ever in sight on this floor (column-major, like GameState.explored). */
	readonly seen: readonly (readonly boolean[])[];
	/** GameState.terrain where seen, rock (1) elsewhere — the only map the bot may walk on. */
	readonly knownTerrain: readonly (readonly number[])[];
	/** Remembered loot by point key — dropped once its tile is in sight and empty. */
	readonly loot: ReadonlyMap<string, LootKind>;
	readonly stairs: Position | undefined;
	/** How many times the bot has searched from each tile (point key). */
	readonly searchCounts: ReadonlyMap<string, number>;
	readonly enemies: readonly SeenEnemy[];
	/** GameState.events as of the last update — the log's new entries are the ones not in here. */
	readonly loggedEvents: readonly GameEvent[];
	/** Wands (itemId) that fizzled when zapped (wand-empty) — kept across floors, like the pack. */
	readonly emptyWandIds: ReadonlySet<number>;
	/** The armor class each armor (itemId) showed while worn — the status line gives it away. Kept across floors. */
	readonly wornArmorClasses: ReadonlyMap<number, number>;
}

export const buildInitialBotKnowledge = (): BotKnowledge => ({
	floor: 0,
	seen: [],
	knownTerrain: [],
	loot: new Map(),
	stairs: undefined,
	searchCounts: new Map(),
	enemies: [],
	loggedEvents: [],
	emptyWandIds: new Set(),
	wornArmorClasses: new Map(),
});

/** The loot memory after this turn: every tile in sight forgotten, then what is in sight on it remembered. */
const deriveLoot = (
	state: GameState,
	previous: ReadonlyMap<string, LootKind>,
	visible: ReadonlySet<string>,
): ReadonlyMap<string, LootKind> => {
	const loot = new Map([...previous].filter(([key]) => !visible.has(key)));
	const remember = (position: Position, kind: LootKind): void => {
		const key = encodePointKey(position.x, position.y);
		if (visible.has(key)) {
			loot.set(key, kind);
		}
	};
	for (const item of state.items) {
		remember(item, "item");
	}
	for (const pile of state.goldPiles) {
		remember(pile, "gold");
	}
	if (state.amulet !== undefined) {
		remember(state.amulet, "item");
	}
	for (const enemy of state.enemies) {
		if (enemy.disguise !== undefined && enemy.disguise !== "stairs") {
			remember(enemy, enemy.disguise === "gold" ? "gold" : "item");
		}
	}
	return loot;
};

/**
 * Carries the bot's knowledge forward to `state`, seeing only what the
 * player sees: the map in sight (GameState.explored, which a mapping scroll
 * also fills), the loot and monsters on it, the stairs once seen, and the
 * log's new entries. `lastAction` (what the bot did to reach `state`)
 * counts a search.
 */
export const deriveNextBotKnowledge = (
	state: GameState,
	previous: BotKnowledge,
	lastAction: Action | undefined,
): BotKnowledge => {
	const sameFloor = previous.floor === state.floor;
	const base = sameFloor ? previous : buildInitialBotKnowledge();
	const visible = computePlayerVisiblePoints(state);
	const seen = state.explored.map((column, x) =>
		column.map(
			(explored, y) =>
				explored ||
				(base.seen[x]?.[y] ?? false) ||
				visible.has(encodePointKey(x, y)),
		),
	);
	const knownTerrain = state.terrain.map((column, x) =>
		column.map((tile, y) => (seen[x]?.[y] === true ? tile : 1)),
	);
	const loggedSet = new Set(previous.loggedEvents);
	const newEvents = state.events.filter((event) => !loggedSet.has(event));
	const playerKey = encodePointKey(state.player.x, state.player.y);
	const zappedId =
		lastAction?.type === "use-item" ? lastAction.payload.itemId : undefined;
	const emptyWandIds =
		zappedId !== undefined &&
		newEvents.some((event) => event.type === "wand-empty")
			? new Set([...previous.emptyWandIds, zappedId])
			: previous.emptyWandIds;
	const searchCounts =
		sameFloor && lastAction?.type === "search"
			? new Map([
					...base.searchCounts,
					[playerKey, (base.searchCounts.get(playerKey) ?? 0) + 1],
				])
			: base.searchCounts;
	const stairsSeen = seen[state.stairs.x]?.[state.stairs.y] === true;
	return {
		floor: state.floor,
		seen,
		knownTerrain,
		loot: deriveLoot(state, base.loot, visible),
		stairs: stairsSeen ? state.stairs : undefined,
		searchCounts,
		enemies: deriveSeenEnemies(state, base.enemies, newEvents),
		loggedEvents: state.events,
		emptyWandIds,
		wornArmorClasses: new Map([
			...previous.wornArmorClasses,
			...state.inventory.flatMap((item): [number, number][] =>
				item.kind === "armor" && item.equipped
					? [[item.itemId, calculateArmorClass(item)]]
					: [],
			),
		]),
	};
};

/**
 * The kind the player knows `item` to be: food, weapons and armor always,
 * a potion, scroll, ring or wand only once its kind is identified (by use
 * or an identify scroll — GameState.identifiedItemKinds). Undefined while it
 * still hides behind its appearance.
 */
export const findKnownKind = (
	state: GameState,
	item: HeldItem,
): ItemKind | undefined =>
	IDENTIFIABLE_ITEM_KINDS.includes(item.kind) &&
	!state.identifiedItemKinds.includes(item.kind)
		? undefined
		: item.kind;

/** The first held item known to be one of `kinds`, in the order of `kinds`. */
export const findHeldKnownItem = (
	state: GameState,
	kinds: readonly ItemKind[],
	isUsable: (item: HeldItem) => boolean = () => true,
): HeldItem | undefined => {
	for (const kind of kinds) {
		const held = state.inventory.find(
			(item) => findKnownKind(state, item) === kind && isUsable(item),
		);
		if (held !== undefined) {
			return held;
		}
	}
	return undefined;
};

/**
 * Whether the player knows `item` is cursed: a curse shows the moment the
 * item is put on (pickups.ts's curse-revealed), so only a worn one can be.
 */
export const isKnownCursed = (item: HeldItem): boolean =>
	"equipped" in item && item.equipped && "cursed" in item && item.cursed;

/** Whether a wand might still have charges, as far as the player knows: not one that fizzled (`emptyWandIds`), nor one whose charges are known to be 0. */
export const mayHaveCharges = (
	state: GameState,
	item: HeldItem,
	emptyWandIds: ReadonlySet<number>,
): boolean =>
	!isWandKind(item.kind) ||
	(!emptyWandIds.has(item.itemId) &&
		!(
			state.knownItemIds.includes(item.itemId) &&
			"charges" in item &&
			item.charges === 0
		));
