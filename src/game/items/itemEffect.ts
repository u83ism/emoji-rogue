import type { Direction, GameState, HeldItem } from "../state.ts";
import {
	applyToggleArmorEquip,
	applyToggleWeaponEquip,
} from "./equipment/equipment.ts";
import {
	applyUseEnchantArmorScroll,
	applyUseEnchantWeaponScroll,
	applyUseProtectArmorScroll,
	applyUseRemoveCurseScroll,
} from "./equipment/equipmentScrolls.ts";
import { applyUseFood } from "./food.ts";
import { applyUsePotion } from "./potions/potions.ts";
import { applyToggleRingEquip } from "./rings/rings.ts";
import { applyUseIdentifyScroll } from "./scrolls/identifyScrolls.ts";
import {
	applyUseAggravateMonstersScroll,
	applyUseConfuseMonsterScroll,
	applyUseCreateMonsterScroll,
	applyUseFoodDetectionScroll,
	applyUseHoldMonsterScroll,
	applyUseMappingScroll,
	applyUseScareMonsterScroll,
	applyUseSleepScroll,
	applyUseTeleportScroll,
} from "./scrolls/scrolls.ts";
import {
	applyUseColdWand,
	applyUseFireWand,
	applyUseLightningWand,
} from "./wands/boltWands.ts";
import { applyUseDrainLifeWand } from "./wands/drainWand.ts";
import { applyUseLightWand } from "./wands/lightWand.ts";
import { applyUsePolymorphWand } from "./wands/polymorphWand.ts";
import {
	applyUseCancellationWand,
	applyUseInvisibilityWand,
	applyUseTeleportToWand,
	applyUseTeleportWand,
} from "./wands/teleportWands.ts";
import {
	applyUseHasteMonsterWand,
	applyUseMagicMissileWand,
	applyUseNothingWand,
	applyUseSlowWand,
} from "./wands/wands.ts";

/**
 * The per-item effect. Deliberately exhaustive with no default: adding an
 * ItemKind without wiring a handler here must be a compile error, never a
 * silent fallthrough into some other item's effect. Weapon/armor/ring toggle
 * equip state instead of being consumed — see applyUseItem, which reads
 * item.kind (not a same-reference check) to decide whether to remove the
 * item from inventory afterward. Every other handler may return the input
 * state unchanged (same reference) to signal "nothing happened", which
 * applyUseItem reads as "don't consume" — a wand with no visible target.
 * A scroll is always used up once read, even when it finds nothing to work
 * on (original Rogue's read_scroll()) — see applyScrollWasted.
 */
export const applyItemEffect = (
	state: GameState,
	item: HeldItem,
	targetItemId: number | undefined,
	direction: Direction | undefined,
): GameState => {
	switch (item.kind) {
		case "weapon":
			return applyToggleWeaponEquip(state, item);
		case "armor":
			return applyToggleArmorEquip(state, item);
		case "regeneration-ring":
		case "sustenance-ring":
		case "stealth-ring":
		case "aggravate-monster-ring":
		case "protection-ring":
		case "add-strength-ring":
		case "sustain-strength-ring":
		case "adornment-ring":
		case "dexterity-ring":
		case "increase-damage-ring":
		case "teleportation-ring":
		case "maintain-armor-ring":
		case "see-invisible-ring":
		case "searching-ring":
			return applyToggleRingEquip(state, item);
		case "enchant-weapon-scroll":
			return applyUseEnchantWeaponScroll(state);
		case "enchant-armor-scroll":
			return applyUseEnchantArmorScroll(state);
		case "protect-armor-scroll":
			return applyUseProtectArmorScroll(state);
		case "remove-curse-scroll":
			return applyUseRemoveCurseScroll(state);
		case "teleport-scroll":
			return applyUseTeleportScroll(state);
		case "mapping-scroll":
			return applyUseMappingScroll(state);
		case "identify-potion-scroll":
			return applyUseIdentifyScroll(
				state,
				"identify-potion-scroll",
				targetItemId,
			);
		case "confuse-monster-scroll":
			return applyUseConfuseMonsterScroll(state);
		case "hold-monster-scroll":
			return applyUseHoldMonsterScroll(state);
		case "sleep-scroll":
			return applyUseSleepScroll(state);
		case "create-monster-scroll":
			return applyUseCreateMonsterScroll(state);
		case "identify-scroll-scroll":
			return applyUseIdentifyScroll(
				state,
				"identify-scroll-scroll",
				targetItemId,
			);
		case "identify-ring-wand-scroll":
			return applyUseIdentifyScroll(
				state,
				"identify-ring-wand-scroll",
				targetItemId,
			);
		case "identify-weapon-scroll":
			return applyUseIdentifyScroll(
				state,
				"identify-weapon-scroll",
				targetItemId,
			);
		case "identify-armor-scroll":
			return applyUseIdentifyScroll(
				state,
				"identify-armor-scroll",
				targetItemId,
			);
		case "food-detection-scroll":
			return applyUseFoodDetectionScroll(state);
		case "scare-monster-scroll":
			return applyUseScareMonsterScroll(state);
		case "aggravate-monsters-scroll":
			return applyUseAggravateMonstersScroll(state);
		case "food-ration":
		case "fruit":
			return applyUseFood(state, item.kind);
		case "slow-wand":
			return applyUseSlowWand(state, direction);
		case "teleport-wand":
			return applyUseTeleportWand(state, direction);
		case "magic-missile-wand":
			return applyUseMagicMissileWand(state, direction);
		case "polymorph-wand":
			return applyUsePolymorphWand(state, direction);
		case "cancellation-wand":
			return applyUseCancellationWand(state, direction);
		case "invisibility-wand":
			return applyUseInvisibilityWand(state, direction);
		case "drain-life-wand":
			return applyUseDrainLifeWand(state, direction);
		case "lightning-wand":
			return applyUseLightningWand(state, direction);
		case "cold-wand":
			return applyUseColdWand(state, direction);
		case "fire-wand":
			return applyUseFireWand(state, direction);
		case "light-wand":
			return applyUseLightWand(state, direction);
		case "nothing-wand":
			return applyUseNothingWand(state, direction);
		case "teleport-to-wand":
			return applyUseTeleportToWand(state, direction);
		case "haste-monster-wand":
			return applyUseHasteMonsterWand(state, direction);
		case "heal-potion":
		case "poison-potion":
		case "gain-strength-potion":
		case "confusion-potion":
		case "levitation-potion":
		case "blindness-potion":
		case "raise-level-potion":
		case "detect-monster-potion":
		case "hallucination-potion":
		case "restore-strength-potion":
		case "extra-healing-potion":
		case "haste-self-potion":
		case "see-invisible-potion":
		case "magic-detection-potion":
			return applyUsePotion(state, item.kind);
	}
};
