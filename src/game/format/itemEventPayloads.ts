import { STRENGTH_MAX, STRENGTH_MIN } from "../combat/strength.js";
import {
	ARMOR_KIND_VALUES,
	FOOD_KINDS,
	type GameEvent,
	WEAPON_KIND_VALUES,
} from "../events.js";
import {
	isBooleanValue,
	isEnemyKind,
	isInteger,
	isItemKind,
	isNonNegativeInteger,
	isOneOf,
	isPositiveInteger,
} from "./primitives.js";

// The payload checks of the events about the player's own items — the same
// events src/shell/itemEventMessages.ts words (ItemUseEvent). The rest, and
// the table over every event type, are eventPayloads.ts.

export type PayloadValidator = (payload: Record<string, unknown>) => boolean;

/** An event whose payload is always empty carries nothing to validate. */
export const emptyPayload: PayloadValidator = () => true;

/** An event payload naming one item: its ItemKind, plus which weapon/armor it is when it is one. */
export const isItemEventPayload = (payload: Record<string, unknown>): boolean =>
	isItemKind(payload.kind) &&
	(payload.variant === undefined ||
		(payload.kind === "weapon" &&
			isOneOf(WEAPON_KIND_VALUES, payload.variant)) ||
		(payload.kind === "armor" && isOneOf(ARMOR_KIND_VALUES, payload.variant)));

export const ITEM_EVENT_PAYLOAD_VALIDATORS = {
	"player-healed": (payload) =>
		isItemKind(payload.by) && isNonNegativeInteger(payload.amount),
	"item-picked-up": isItemEventPayload,
	"inventory-full": isItemEventPayload,
	"item-dropped": isItemEventPayload,
	"weapon-equipped": (payload) =>
		isOneOf(WEAPON_KIND_VALUES, payload.weaponKind) &&
		isInteger(payload.hitBonus) &&
		isInteger(payload.damageBonus),
	"armor-equipped": (payload) =>
		isOneOf(ARMOR_KIND_VALUES, payload.armorKind) &&
		isInteger(payload.armorClass),
	"player-ate": (payload) =>
		isOneOf(FOOD_KINDS, payload.kind) &&
		isNonNegativeInteger(payload.amount) &&
		isBooleanValue(payload.awful),
	"player-poisoned": (payload) => isNonNegativeInteger(payload.strengthLost),
	"floor-mapped": emptyPayload,
	"item-kind-identified": (payload) => isItemKind(payload.kind),
	"player-strengthened": (payload) =>
		isInteger(payload.strength) &&
		payload.strength >= STRENGTH_MIN &&
		payload.strength <= STRENGTH_MAX,
	"scroll-wasted": (payload) => isItemKind(payload.kind),
	"wand-empty": (payload) => isItemKind(payload.kind),
	"ring-hands-full": emptyPayload,
	"armor-already-worn": emptyPayload,
	"strength-restored": (payload) =>
		isInteger(payload.strength) &&
		payload.strength >= STRENGTH_MIN &&
		payload.strength <= STRENGTH_MAX,
	"player-hasted": (payload) => isPositiveInteger(payload.turns),
	"player-exhausted": (payload) => isNonNegativeInteger(payload.turns),
	"player-sees-invisible": (payload) => isPositiveInteger(payload.turns),
	"player-fell-asleep": (payload) => isPositiveInteger(payload.turns),
	"monster-created": (payload) =>
		payload.target === undefined || isEnemyKind(payload.target),
	"monsters-aggravated": emptyPayload,
	"ring-equipped": (payload) => isItemKind(payload.kind),
	"weapon-enchanted": (payload) =>
		(payload.stat === "hit" || payload.stat === "damage") &&
		isPositiveInteger(payload.bonus),
	"armor-enchanted": (payload) => isPositiveInteger(payload.bonus),
	"player-confused": (payload) => isPositiveInteger(payload.turns),
	"player-levitated": (payload) => isPositiveInteger(payload.turns),
	"armor-protected": emptyPayload,
	"player-blinded": (payload) => isPositiveInteger(payload.turns),
	"player-detected-monsters": (payload) => isPositiveInteger(payload.turns),
	"item-unequipped": (payload) => isItemKind(payload.kind),
	"equip-blocked-cursed": (payload) => isItemKind(payload.kind),
	"curse-revealed": (payload) => isItemKind(payload.kind),
	"items-decursed": (payload) => isPositiveInteger(payload.count),
	"hands-glowing": emptyPayload,
	"player-hallucinated": (payload) => isPositiveInteger(payload.turns),
} as const satisfies Partial<Record<GameEvent["type"], PayloadValidator>>;
