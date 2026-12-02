import { err } from "../../result.js";
import {
	ARMOR_KIND_VALUES,
	type ItemKind,
	isValuedRingKind,
	isWandKind,
	type ValuedRingKind,
	type WandKind,
	WEAPON_KIND_VALUES,
} from "../events.js";
import {
	type ConsumableKind,
	type FloorItemView,
	type HeldItemView,
	isConsumableKind,
	isPlainRingKind,
	type PlainRingKind,
	shapeOfKind,
} from "../items/itemShape.js";
import type { HeldItem, Item } from "../state.js";
import { isBooleanValue, isItemKind, isOneOf, isRecord } from "./primitives.js";
import { type Check, guarded, integer, literal, objectOf } from "./schema.js";

// Save-file checks for floor Items and HeldItems: one object check per item
// shape (items/itemShape.ts), picked by the kind's shape. Where an item lies
// is checked against the terrain later (validateGameState.ts).

type HeldItemOf<Kind extends ItemKind> = Extract<HeldItem, { kind: Kind }>;
type FloorItemOf<Kind extends ItemKind> = Extract<Item, { kind: Kind }>;

const kindOf = <Kind extends ItemKind>(
	isKind: (kind: ItemKind) => kind is Kind,
): Check<Kind> =>
	guarded((value): value is Kind => isItemKind(value) && isKind(value));

const itemId = integer({ min: 1 });
const flag = guarded(isBooleanValue);
const weaponKind = guarded((value) => isOneOf(WEAPON_KIND_VALUES, value));
const armorKind = guarded((value) => isOneOf(ARMOR_KIND_VALUES, value));
const plainRingKind = kindOf(isPlainRingKind);
const valuedRingKind = kindOf(isValuedRingKind);
const wandKind = kindOf(isWandKind);
const charges = integer({ min: 0 });

const HELD_ITEM_CHECKS: Readonly<
	Record<HeldItemView["shape"], Check<HeldItem>>
> = {
	weapon: objectOf<HeldItemOf<"weapon">>({
		itemId,
		kind: literal("weapon"),
		weaponKind,
		equipped: flag,
		cursed: flag,
		hitBonus: integer(),
		damageBonus: integer(),
		quantity: integer({ min: 1 }),
	}),
	armor: objectOf<HeldItemOf<"armor">>({
		itemId,
		kind: literal("armor"),
		armorKind,
		equipped: flag,
		cursed: flag,
		defenseBonus: integer(),
		rustProtected: flag,
	}),
	"plain-ring": objectOf<HeldItemOf<PlainRingKind>>({
		itemId,
		kind: plainRingKind,
		equipped: flag,
		cursed: flag,
	}),
	"valued-ring": objectOf<HeldItemOf<ValuedRingKind>>({
		itemId,
		kind: valuedRingKind,
		equipped: flag,
		cursed: flag,
		bonus: integer(),
	}),
	wand: objectOf<HeldItemOf<WandKind>>({ itemId, kind: wandKind, charges }),
	consumable: objectOf<HeldItemOf<ConsumableKind>>({
		itemId,
		kind: kindOf(isConsumableKind),
	}),
};

/** A held item, by its kind's shape (a held scare monster scroll is a plain consumable). */
export const checkHeldItem: Check<HeldItem> = (value) => {
	if (!isRecord(value) || !isItemKind(value.kind)) {
		return err("");
	}
	const shape = shapeOfKind(value.kind);
	return HELD_ITEM_CHECKS[
		shape === "scare-monster-scroll" ? "consumable" : shape
	](value);
};

const x = integer({ min: 0 });
const y = integer({ min: 0 });

const FLOOR_ITEM_CHECKS: Readonly<Record<FloorItemView["shape"], Check<Item>>> =
	{
		weapon: objectOf<FloorItemOf<"weapon">>({
			x,
			y,
			kind: literal("weapon"),
			identity: objectOf<FloorItemOf<"weapon">["identity"]>({
				itemId,
				weaponKind,
				cursed: flag,
				hitBonus: integer(),
				damageBonus: integer(),
				quantity: integer({ min: 1 }),
			}),
		}),
		armor: objectOf<FloorItemOf<"armor">>({
			x,
			y,
			kind: literal("armor"),
			identity: objectOf<FloorItemOf<"armor">["identity"]>({
				itemId,
				armorKind,
				cursed: flag,
				defenseBonus: integer(),
				rustProtected: flag,
			}),
		}),
		"plain-ring": objectOf<FloorItemOf<PlainRingKind>>({
			x,
			y,
			kind: plainRingKind,
			identity: objectOf<FloorItemOf<PlainRingKind>["identity"]>({
				itemId,
				cursed: flag,
			}),
		}),
		"valued-ring": objectOf<FloorItemOf<ValuedRingKind>>({
			x,
			y,
			kind: valuedRingKind,
			identity: objectOf<FloorItemOf<ValuedRingKind>["identity"]>({
				itemId,
				cursed: flag,
				bonus: integer(),
			}),
		}),
		wand: objectOf<FloorItemOf<WandKind>>({
			x,
			y,
			kind: wandKind,
			identity: objectOf<FloorItemOf<WandKind>["identity"]>({
				itemId,
				charges,
			}),
		}),
		"scare-monster-scroll": objectOf<FloorItemOf<"scare-monster-scroll">>({
			x,
			y,
			kind: literal("scare-monster-scroll"),
			/* anything but true reads as never picked up */
			pickedUp: (value) => ({ ok: true, value: value === true }),
		}),
		consumable: objectOf<
			FloorItemOf<Exclude<ConsumableKind, "scare-monster-scroll">>
		>({
			x,
			y,
			kind: kindOf(
				(kind): kind is Exclude<ConsumableKind, "scare-monster-scroll"> =>
					isConsumableKind(kind) && kind !== "scare-monster-scroll",
			),
		}),
	};

/** A floor (or carried) item, by its kind's shape. */
export const checkFloorItem: Check<Item> = (value) =>
	isRecord(value) && isItemKind(value.kind)
		? FLOOR_ITEM_CHECKS[shapeOfKind(value.kind)](value)
		: err("");
