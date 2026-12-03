import {
	type ItemKind,
	isRingKind,
	isValuedRingKind,
	isWandKind,
	type RingKind,
	type ValuedRingKind,
	type WandKind,
} from "../events.ts";
import type { HeldItem, Item } from "../state.ts";

// The one place that sorts the item kinds into the shapes HeldItem and Item
// take (weapon, armor, two kinds of ring, wand, the rest). Code that only
// needs the shape — moving an item between the floor and the pack, rebuilding
// one from a save — switches exhaustively over `shape` instead of listing
// every wand or ring kind again (docs/review-2026-12-02.md, ④).

export type PlainRingKind = Exclude<RingKind, ValuedRingKind>;
export type ConsumableKind = Exclude<
	ItemKind,
	"weapon" | "armor" | RingKind | WandKind
>;

type HeldItemOf<Kind extends ItemKind> = Extract<HeldItem, { kind: Kind }>;
type FloorItemOf<Kind extends ItemKind> = Extract<Item, { kind: Kind }>;

export const isPlainRingKind = (kind: ItemKind): kind is PlainRingKind =>
	isRingKind(kind) && !isValuedRingKind(kind);

/** Which shape a kind takes as a floor Item (held, the scare monster scroll is a plain consumable). */
export const shapeOfKind = (kind: ItemKind): FloorItemView["shape"] => {
	if (kind === "weapon" || kind === "armor") return kind;
	if (kind === "scare-monster-scroll") return kind;
	if (isWandKind(kind)) return "wand";
	if (isValuedRingKind(kind)) return "valued-ring";
	if (isRingKind(kind)) return "plain-ring";
	return "consumable";
};

/** Whether `kind` is one of the consumables — everything shapeOfKind leaves over (the scare monster scroll included). */
export const isConsumableKind = (kind: ItemKind): kind is ConsumableKind => {
	const shape = shapeOfKind(kind);
	return shape === "consumable" || shape === "scare-monster-scroll";
};

export type HeldItemView =
	| { readonly shape: "weapon"; readonly item: HeldItemOf<"weapon"> }
	| { readonly shape: "armor"; readonly item: HeldItemOf<"armor"> }
	| { readonly shape: "plain-ring"; readonly item: HeldItemOf<PlainRingKind> }
	| {
			readonly shape: "valued-ring";
			readonly item: HeldItemOf<ValuedRingKind>;
	  }
	| { readonly shape: "wand"; readonly item: HeldItemOf<WandKind> }
	| { readonly shape: "consumable"; readonly item: HeldItemOf<ConsumableKind> };

export type FloorItemView =
	| { readonly shape: "weapon"; readonly item: FloorItemOf<"weapon"> }
	| { readonly shape: "armor"; readonly item: FloorItemOf<"armor"> }
	| { readonly shape: "plain-ring"; readonly item: FloorItemOf<PlainRingKind> }
	| {
			readonly shape: "valued-ring";
			readonly item: FloorItemOf<ValuedRingKind>;
	  }
	| { readonly shape: "wand"; readonly item: FloorItemOf<WandKind> }
	| {
			readonly shape: "scare-monster-scroll";
			readonly item: FloorItemOf<"scare-monster-scroll">;
	  }
	| {
			readonly shape: "consumable";
			readonly item: FloorItemOf<
				Exclude<ConsumableKind, "scare-monster-scroll">
			>;
	  };

const isWandHeldItem = (item: HeldItem): item is HeldItemOf<WandKind> =>
	isWandKind(item.kind);
const isValuedRingHeldItem = (
	item: HeldItem,
): item is HeldItemOf<ValuedRingKind> => isValuedRingKind(item.kind);
const isPlainRingHeldItem = (
	item: HeldItem,
): item is HeldItemOf<PlainRingKind> => isPlainRingKind(item.kind);

/** A held item together with which shape it has. */
export const viewHeldItem = (item: HeldItem): HeldItemView => {
	if (item.kind === "weapon") return { shape: "weapon", item };
	if (item.kind === "armor") return { shape: "armor", item };
	if (isWandHeldItem(item)) return { shape: "wand", item };
	if (isValuedRingHeldItem(item)) return { shape: "valued-ring", item };
	if (isPlainRingHeldItem(item)) return { shape: "plain-ring", item };
	/* every other kind is a consumable — the compiler checks nothing is left */
	return { shape: "consumable", item };
};

const isWandFloorItem = (item: Item): item is FloorItemOf<WandKind> =>
	isWandKind(item.kind);
const isValuedRingFloorItem = (
	item: Item,
): item is FloorItemOf<ValuedRingKind> => isValuedRingKind(item.kind);
const isPlainRingFloorItem = (item: Item): item is FloorItemOf<PlainRingKind> =>
	isPlainRingKind(item.kind);

/** A floor item together with which shape it has. */
export const viewFloorItem = (item: Item): FloorItemView => {
	if (item.kind === "weapon") return { shape: "weapon", item };
	if (item.kind === "armor") return { shape: "armor", item };
	if (item.kind === "scare-monster-scroll") {
		return { shape: "scare-monster-scroll", item };
	}
	if (isWandFloorItem(item)) return { shape: "wand", item };
	if (isValuedRingFloorItem(item)) return { shape: "valued-ring", item };
	if (isPlainRingFloorItem(item)) return { shape: "plain-ring", item };
	/* every other kind is a consumable — the compiler checks nothing is left */
	return { shape: "consumable", item };
};
