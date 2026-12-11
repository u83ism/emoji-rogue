import { drawIsWithinPercent, type Rng } from "../../rng.ts";
import {
	FOOD_DROUGHT_FLOOR_LIMIT,
	ITEM_DRAW_ATTEMPTS_PER_FLOOR,
	ITEM_DRAW_CHANCE_PERCENT,
} from "../balance.ts";
import { hasItemIdentity, type ItemKind, isFoodKind } from "../events.ts";
import { buildFloorItem } from "../items/inventory/heldItemFactory.ts";
import type { Item, Position } from "../state.ts";
import {
	calculateCategoryTotalWeight,
	ITEM_CATEGORY_TOTAL_WEIGHT,
	ITEM_CATEGORY_WEIGHTS,
	ITEM_KIND_WEIGHTS,
	pickByWeight,
} from "./spawnTable.ts";

/** The items drawFloorItems scatters on a floor — gold and enemies are placed per room instead (rooms.ts), traps by traps.ts. */
export interface FloorItems {
	readonly items: readonly Item[];
	/** `nextItemId` after this floor's weapon/armor/ring/wand spawns each consumed one — see heldItemFactory.ts's buildFloorItem. */
	readonly nextItemId: number;
	/** The food drought counter to carry to the next floor (original Rogue's no_food). */
	readonly floorsWithoutFood: number;
}

/**
 * Original Rogue's new_thing(): which kind one found item is. The category
 * comes from ITEM_CATEGORY_WEIGHTS — or is food for sure once
 * `floorsWithoutFood` has passed FOOD_DROUGHT_FLOOR_LIMIT — then the kind
 * within it by its own weight (spawnTable.ts).
 */
export const drawItemKind = (rng: Rng, floorsWithoutFood: number): ItemKind => {
	const category =
		floorsWithoutFood > FOOD_DROUGHT_FLOOR_LIMIT
			? "food"
			: pickByWeight(
					ITEM_CATEGORY_WEIGHTS,
					rng.drawInt(0, ITEM_CATEGORY_TOTAL_WEIGHT - 1),
				).category;
	return pickByWeight(
		ITEM_KIND_WEIGHTS[category],
		rng.drawInt(0, calculateCategoryTotalWeight(category) - 1),
	).kind;
};

/**
 * Every item on a fresh floor, by consuming `rng`, as original Rogue's
 * put_things():
 * ITEM_DRAW_ATTEMPTS_PER_FLOOR attempts, each making one item with
 * ITEM_DRAW_CHANCE_PERCENT chance (drawItemKind) — none at all when
 * `placesItems` is false (climbing back with the amulet). The food drought
 * counter goes up by one for the floor itself (new_level()'s no_food++)
 * and back to 0 with any food. Each item's tile comes from `drawTile` —
 * find_floor(NULL, …), a free tile inside a random room (spawnPool.ts's
 * drawRoomFloorTile); an item that finds none is left out.
 * A weapon/armor/ring/wand also gets its identity rolled here, once, from
 * `nextItemId` — see heldItemFactory.ts's buildFloorItem.
 */
export const drawFloorItems = (
	drawTile: () => Position | undefined,
	rng: Rng,
	nextItemId: number,
	previousFloorsWithoutFood: number,
	placesItems: boolean,
): FloorItems => {
	let itemId = nextItemId;
	let floorsWithoutFood = previousFloorsWithoutFood + 1;
	const items: Item[] = [];
	for (
		let attempt = 0;
		placesItems && attempt < ITEM_DRAW_ATTEMPTS_PER_FLOOR;
		attempt++
	) {
		if (!drawIsWithinPercent(rng, ITEM_DRAW_CHANCE_PERCENT)) {
			continue;
		}
		const kind = drawItemKind(rng, floorsWithoutFood);
		if (isFoodKind(kind)) {
			floorsWithoutFood = 0;
		}
		const tile = drawTile();
		if (tile === undefined) {
			continue;
		}
		items.push(buildFloorItem(kind, itemId, tile, rng));
		if (hasItemIdentity(kind)) {
			itemId += 1;
		}
	}

	return { items, nextItemId: itemId, floorsWithoutFood };
};
