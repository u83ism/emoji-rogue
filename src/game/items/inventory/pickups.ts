import { INVENTORY_CAPACITY } from "../../balance.ts";
import { buildEventLog, hasItemIdentity } from "../../events.ts";
import type { GameState } from "../../state.ts";
import { toItemEventPayload } from "../equipment/equipmentKinds.ts";
import { toHeldItem } from "./heldItemFactory.ts";
import {
	addToInventory,
	findStackTarget,
	replaceHeldItem,
} from "./inventory.ts";

/**
 * Picks up the item under the player's feet into inventory, if any — no
 * longer used immediately (that's the "use-item" action's job). Refused
 * (item stays on the floor) once the inventory is already at
 * INVENTORY_CAPACITY: every pickup takes its own slot, even of a kind
 * already held (no stacking — see GameState.inventory). A weapon/armor/ring's
 * identity was already rolled at floor generation (see
 * heldItemFactory.ts's buildFloorItem) — toHeldItem just reads it back,
 * consuming no rng and no itemId. Only a consumable, which has no identity
 * concept, consumes a fresh itemId here.
 */
export const deriveItemPickupState = (state: GameState): GameState => {
	const item = state.items.find(
		(candidate) =>
			candidate.x === state.player.x && candidate.y === state.player.y,
	);
	if (item === undefined) {
		return state;
	}
	if (item.kind === "scare-monster-scroll" && item.pickedUp) {
		/* original Rogue's pick_up(): ISFOUND — it turns to dust */
		return {
			...state,
			items: state.items.filter((candidate) => candidate !== item),
			events: buildEventLog(state.events, [
				{ type: "scroll-turned-to-dust", payload: {} },
			]),
		};
	}
	const heldItem = toHeldItem(item, state.nextItemId);
	const stackTarget = findStackTarget(state.inventory, heldItem);
	if (stackTarget !== undefined && heldItem.kind === "weapon") {
		/* joins the stack already held: no new slot, so capacity never refuses it */
		return {
			...state,
			inventory: replaceHeldItem(state.inventory, stackTarget.itemId, {
				...stackTarget,
				quantity: stackTarget.quantity + heldItem.quantity,
			}),
			items: state.items.filter((candidate) => candidate !== item),
			events: buildEventLog(state.events, [
				{ type: "item-picked-up", payload: toItemEventPayload(heldItem) },
			]),
		};
	}
	if (state.inventory.length >= INVENTORY_CAPACITY) {
		return {
			...state,
			events: buildEventLog(state.events, [
				{ type: "inventory-full", payload: toItemEventPayload(heldItem) },
			]),
		};
	}
	const isFreshConsumable = !hasItemIdentity(item.kind);
	return {
		...state,
		inventory: addToInventory(state.inventory, heldItem),
		nextItemId: isFreshConsumable ? state.nextItemId + 1 : state.nextItemId,
		items: state.items.filter((candidate) => candidate !== item),
		events: buildEventLog(state.events, [
			{ type: "item-picked-up", payload: toItemEventPayload(heldItem) },
		]),
	};
};

/**
 * Picks up the Amulet of Yendor if it is lying under the player's feet
 * (only possible on a floor from AMULET_FLOOR down, before it has been taken). Unconditional and
 * immediate, like gold — there is no "use" step, and hasAmulet never turns
 * back off once set.
 */
export const deriveAmuletPickupState = (state: GameState): GameState => {
	if (
		state.amulet === undefined ||
		state.amulet.x !== state.player.x ||
		state.amulet.y !== state.player.y
	) {
		return state;
	}
	return {
		...state,
		amulet: undefined,
		hasAmulet: true,
		events: buildEventLog(state.events, [
			{ type: "amulet-obtained", payload: {} },
		]),
	};
};

/**
 * Adds any gold pile under the player's feet straight to goldCollected — no
 * inventory slot, no use-item step, unlike Item. Picking up gold is
 * unconditional and immediate.
 */
export const deriveGoldPickupState = (state: GameState): GameState => {
	const pile = state.goldPiles.find(
		(candidate) =>
			candidate.x === state.player.x && candidate.y === state.player.y,
	);
	if (pile === undefined) {
		return state;
	}
	return {
		...state,
		goldCollected: state.goldCollected + pile.amount,
		goldPiles: state.goldPiles.filter((candidate) => candidate !== pile),
		events: buildEventLog(state.events, [
			{ type: "gold-collected", payload: { amount: pile.amount } },
		]),
	};
};
