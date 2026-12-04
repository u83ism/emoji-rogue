import { buildEventLog } from "../../events.ts";
import type { GameState, HeldItem, Item, Position } from "../../state.ts";
import { toItemEventPayload } from "../equipment/equipmentKinds.ts";
import { viewHeldItem } from "../itemShape.ts";
import { removeHeldItem } from "./inventory.ts";

/**
 * The floor Item a dropped HeldItem becomes. A weapon/armor/ring carries its
 * already-rolled identity (itemId, curse, bonus) along so picking it back up
 * restores the exact same item instead of rolling a fresh one — see Item's
 * doc comment for why this field exists.
 */
const toFloorItem = (item: HeldItem, position: Position): Item => {
	const view = viewHeldItem(item);
	switch (view.shape) {
		case "weapon": {
			const { kind, equipped: _equipped, ...identity } = view.item;
			return { ...position, kind, identity };
		}
		case "armor": {
			const { kind, equipped: _equipped, ...identity } = view.item;
			return { ...position, kind, identity };
		}
		case "plain-ring": {
			const { kind, equipped: _equipped, ...identity } = view.item;
			return { ...position, kind, identity };
		}
		case "valued-ring": {
			const { kind, equipped: _equipped, ...identity } = view.item;
			return { ...position, kind, identity };
		}
		case "wand": {
			const { kind, ...identity } = view.item;
			return { ...position, kind, identity };
		}
		case "consumable": {
			const { kind } = view.item;
			/* a held scare monster scroll was picked up: the next pickup turns it to dust */
			return kind === "scare-monster-scroll"
				? { ...position, kind, pickedUp: true }
				: { ...position, kind };
		}
	}
};

/**
 * Drops the held item matching `itemId` onto the tile under the player. A
 * no-op (same reference) when `itemId` is not held, or when it is a
 * currently-equipped cursed weapon/armor/ring — a cursed item can't be
 * removed at all while equipped (logs equip-blocked-cursed, same as trying
 * to unequip it directly; see items/equipment/equipment.ts and items/rings/rings.ts), so
 * dropping it must not be a back door around that lock. If an item already
 * lies on that exact tile (the player is standing on one it never picked up
 * — INVENTORY_CAPACITY refused it, or a teleport landed there), the two
 * simply share the tile; picking either back up
 * takes repeated visits, an accepted rare edge case.
 */
export const deriveItemDropState = (
	state: GameState,
	itemId: number,
): GameState => {
	const item = state.inventory.find((entry) => entry.itemId === itemId);
	if (item === undefined) {
		return state;
	}
	if ("equipped" in item && item.equipped && item.cursed) {
		return {
			...state,
			events: buildEventLog(state.events, [
				{ type: "equip-blocked-cursed", payload: { kind: item.kind } },
			]),
		};
	}
	return {
		...state,
		inventory: removeHeldItem(state.inventory, itemId),
		items: [
			...state.items,
			toFloorItem(item, { x: state.player.x, y: state.player.y }),
		],
		events: buildEventLog(state.events, [
			{ type: "item-dropped", payload: toItemEventPayload(item) },
		]),
	};
};
