import { type GameEvent, WEAPON_KIND_VALUES } from "../events.ts";
import {
	emptyPayload,
	ITEM_EVENT_PAYLOAD_VALIDATORS,
	isItemEventPayload,
	type PayloadValidator,
} from "./itemEventPayloads.ts";
import {
	isDeathCause,
	isEnemyKind,
	isEnemyName,
	isNonNegativeInteger,
	isOneOf,
	isPositiveInteger,
	isRecord,
	isTrapKind,
} from "./primitives.ts";

const isBoltKind = (value: unknown): boolean =>
	value === "bolt" || value === "flame" || value === "ice";

/**
 * One payload validator per event type: the item events'
 * (itemEventPayloads.ts) and the rest. Keyed by GameEvent["type"], so adding
 * an event without its validator is a compile error.
 */
const EVENT_PAYLOAD_VALIDATORS: Readonly<
	Record<GameEvent["type"], PayloadValidator>
> = {
	...ITEM_EVENT_PAYLOAD_VALIDATORS,
	/* 0 is a real outcome on the original's scale: an aquator's hit only rusts, and a cursed weapon's penalty can cancel a low roll */
	"player-hit": (payload) =>
		isEnemyName(payload.by) && isNonNegativeInteger(payload.damage),
	"enemy-hit": (payload) =>
		isEnemyName(payload.target) && isNonNegativeInteger(payload.damage),
	"enemy-defeated": (payload) => isEnemyName(payload.target),
	"player-died": (payload) => isDeathCause(payload.by),
	"floor-descended": (payload) => isPositiveInteger(payload.floor),
	"floor-ascended": (payload) => isPositiveInteger(payload.floor),
	"amulet-obtained": emptyPayload,
	"game-won": emptyPayload,
	"player-hungry": emptyPayload,
	"player-weak": emptyPayload,
	"player-fainted": (payload) => isPositiveInteger(payload.turns),
	"gold-collected": (payload) => isPositiveInteger(payload.amount),
	/* any kind can deal 0: the zero-damage kinds always, a dart trap when its dart misses */
	"trap-triggered": (payload) =>
		isTrapKind(payload.kind) && isNonNegativeInteger(payload.damage),
	"player-teleported": (payload) =>
		isNonNegativeInteger(payload.x) &&
		isNonNegativeInteger(payload.y) &&
		(payload.source === "teleport-scroll" ||
			payload.source === "teleport-trap" ||
			payload.source === "teleportation-ring"),
	"item-numbers-known": (payload) => isPositiveInteger(payload.itemId),
	"food-detected": (payload) => isNonNegativeInteger(payload.count),
	"magic-detected": (payload) => isNonNegativeInteger(payload.count),
	"maniacal-laughter": emptyPayload,
	"scroll-turned-to-dust": emptyPayload,
	"gold-stolen": (payload) => isNonNegativeInteger(payload.amount),
	"item-stolen": (payload) => isItemEventPayload(payload),
	"stairs-refused": (payload) =>
		(payload.direction === "down" || payload.direction === "up") &&
		(payload.reason === "no-stairs" ||
			payload.reason === "levitating" ||
			payload.reason === "magically-blocked"),
	"haste-faded": emptyPayload,
	"see-invisible-faded": emptyPayload,
	"trap-found": (payload) => isTrapKind(payload.kind),
	"missile-landed": (payload) => isOneOf(WEAPON_KIND_VALUES, payload.variant),
	"player-stuck": emptyPayload,
	"trap-mystery": (payload) =>
		isNonNegativeInteger(payload.variant) && payload.variant < 11,
	"player-drained": (payload) =>
		(payload.by === "vampire" || payload.by === "wraith") &&
		isPositiveInteger(payload.maxHpLost),
	"player-level-drained": (payload) => isPositiveInteger(payload.level),
	"player-gazed": (payload) => isPositiveInteger(payload.turns),
	"player-held": (payload) => isEnemyKind(payload.by),
	"player-frozen": (payload) => isPositiveInteger(payload.turns),
	"xeroc-revealed": emptyPayload,
	"player-strength-drained": (payload) =>
		isPositiveInteger(payload.strengthLost),
	"armor-rusted": (payload) => isPositiveInteger(payload.amount),
	"armor-rust-blocked": emptyPayload,
	"missile-hit": (payload) =>
		isEnemyName(payload.target) &&
		isOneOf(WEAPON_KIND_VALUES, payload.variant) &&
		isNonNegativeInteger(payload.damage),
	"missile-missed": (payload) =>
		isEnemyName(payload.target) && isOneOf(WEAPON_KIND_VALUES, payload.variant),
	"wand-struck": (payload) =>
		isEnemyName(payload.target) && isPositiveInteger(payload.damage),
	"magic-missile-vanished": (payload) => isEnemyName(payload.target),
	"confusion-faded": emptyPayload,
	"enemy-slowed": (payload) => isEnemyKind(payload.target),
	"enemy-slowed-removed": (payload) => isEnemyKind(payload.target),
	"enemy-hasted": (payload) => isEnemyKind(payload.target),
	"enemy-pulled": (payload) => isEnemyKind(payload.target),
	"enemy-polymorphed": (payload) => isEnemyKind(payload.target),
	"room-lit": emptyPayload,
	tingling: emptyPayload,
	"life-drained": (payload) => isPositiveInteger(payload.lost),
	"enemy-drained": (payload) =>
		isEnemyName(payload.target) && isNonNegativeInteger(payload.damage),
	"bolt-hit": (payload) =>
		isBoltKind(payload.kind) &&
		isEnemyName(payload.target) &&
		isPositiveInteger(payload.damage),
	"bolt-missed": (payload) =>
		isBoltKind(payload.kind) && isEnemyName(payload.target),
	"bolt-deflected": emptyPayload,
	"bolt-dodged": (payload) => isBoltKind(payload.kind),
	"player-bolted": (payload) =>
		isBoltKind(payload.kind) && isPositiveInteger(payload.damage),
	"corridor-glowed": emptyPayload,
	"enemy-unslowed": (payload) => isEnemyKind(payload.target),
	"levitation-faded": emptyPayload,
	"blindness-faded": emptyPayload,
	"player-leveled-up": (payload) => isPositiveInteger(payload.level),
	"paralysis-faded": emptyPayload,
	"detect-monsters-faded": emptyPayload,
	"enemy-gold-drop": (payload) =>
		isEnemyKind(payload.by) && isPositiveInteger(payload.amount),
	"enemy-teleported": (payload) => isEnemyKind(payload.target),
	"enemy-confused": (payload) => isEnemyName(payload.target),
	"hands-stopped-glowing": emptyPayload,
	"secret-door-found": emptyPayload,
	"player-flamed": (payload) => isPositiveInteger(payload.damage),
	"flame-dodged": emptyPayload,
	"enemy-flamed": (payload) =>
		isEnemyName(payload.target) && isPositiveInteger(payload.damage),
	"hallucination-faded": emptyPayload,
	"enemy-held": (payload) => isEnemyKind(payload.target),
	"player-attack-missed": (payload) => isEnemyName(payload.target),
	"enemy-attack-missed": (payload) => isEnemyName(payload.by),
};

/** The same table widened for lookup by an untrusted string key. */
const EVENT_VALIDATOR_LOOKUP: Readonly<Record<string, PayloadValidator>> =
	EVENT_PAYLOAD_VALIDATORS;

/** A logged event: a known type and that type's payload. Passed through as it is. */
export const isGameEvent = (value: unknown): value is GameEvent => {
	if (
		!isRecord(value) ||
		typeof value.type !== "string" ||
		!isRecord(value.payload)
	) {
		return false;
	}
	const validatePayload = EVENT_VALIDATOR_LOOKUP[value.type];
	return validatePayload?.(value.payload) ?? false;
};
