import type { Direction, GameState, HeldItem } from "../state.ts";
import {
	deriveToggleArmorEquipState,
	deriveToggleWeaponEquipState,
} from "./equipment/equipment.ts";
import {
	deriveUseEnchantArmorScrollState,
	deriveUseEnchantWeaponScrollState,
	deriveUseProtectArmorScrollState,
	deriveUseRemoveCurseScrollState,
} from "./equipment/equipmentScrolls.ts";
import { deriveUseFoodState } from "./food.ts";
import { deriveUsePotionState } from "./potions/potions.ts";
import { deriveToggleRingEquipState } from "./rings/rings.ts";
import { deriveUseIdentifyScrollState } from "./scrolls/identifyScrolls.ts";
import {
	deriveUseAggravateMonstersScrollState,
	deriveUseConfuseMonsterScrollState,
	deriveUseCreateMonsterScrollState,
	deriveUseFoodDetectionScrollState,
	deriveUseHoldMonsterScrollState,
	deriveUseMappingScrollState,
	deriveUseScareMonsterScrollState,
	deriveUseSleepScrollState,
	deriveUseTeleportScrollState,
} from "./scrolls/scrolls.ts";
import {
	deriveUseColdWandState,
	deriveUseFireWandState,
	deriveUseLightningWandState,
} from "./wands/boltWands.ts";
import { deriveUseDrainLifeWandState } from "./wands/drainWand.ts";
import { deriveUseLightWandState } from "./wands/lightWand.ts";
import { deriveUsePolymorphWandState } from "./wands/polymorphWand.ts";
import {
	deriveUseCancellationWandState,
	deriveUseInvisibilityWandState,
	deriveUseTeleportToWandState,
	deriveUseTeleportWandState,
} from "./wands/teleportWands.ts";
import {
	deriveUseHasteMonsterWandState,
	deriveUseMagicMissileWandState,
	deriveUseNothingWandState,
	deriveUseSlowWandState,
} from "./wands/wands.ts";

/**
 * The per-item effect. Deliberately exhaustive with no default: adding an
 * ItemKind without wiring a handler here must be a compile error, never a
 * silent fallthrough into some other item's effect. Weapon/armor/ring toggle
 * equip state instead of being consumed — see deriveUseItemState, which reads
 * item.kind (not a same-reference check) to decide whether to remove the
 * item from inventory afterward. Every other handler may return the input
 * state unchanged (same reference) to signal "nothing happened", which
 * deriveUseItemState reads as "don't consume" — a wand with no visible target.
 * A scroll is always used up once read, even when it finds nothing to work
 * on (original Rogue's read_scroll()) — see deriveScrollWastedState.
 */
export const deriveItemEffectState = (
	state: GameState,
	item: HeldItem,
	targetItemId: number | undefined,
	direction: Direction | undefined,
): GameState => {
	switch (item.kind) {
		case "weapon":
			return deriveToggleWeaponEquipState(state, item);
		case "armor":
			return deriveToggleArmorEquipState(state, item);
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
			return deriveToggleRingEquipState(state, item);
		case "enchant-weapon-scroll":
			return deriveUseEnchantWeaponScrollState(state);
		case "enchant-armor-scroll":
			return deriveUseEnchantArmorScrollState(state);
		case "protect-armor-scroll":
			return deriveUseProtectArmorScrollState(state);
		case "remove-curse-scroll":
			return deriveUseRemoveCurseScrollState(state);
		case "teleport-scroll":
			return deriveUseTeleportScrollState(state);
		case "mapping-scroll":
			return deriveUseMappingScrollState(state);
		case "identify-potion-scroll":
			return deriveUseIdentifyScrollState(
				state,
				"identify-potion-scroll",
				targetItemId,
			);
		case "confuse-monster-scroll":
			return deriveUseConfuseMonsterScrollState(state);
		case "hold-monster-scroll":
			return deriveUseHoldMonsterScrollState(state);
		case "sleep-scroll":
			return deriveUseSleepScrollState(state);
		case "create-monster-scroll":
			return deriveUseCreateMonsterScrollState(state);
		case "identify-scroll-scroll":
			return deriveUseIdentifyScrollState(
				state,
				"identify-scroll-scroll",
				targetItemId,
			);
		case "identify-ring-wand-scroll":
			return deriveUseIdentifyScrollState(
				state,
				"identify-ring-wand-scroll",
				targetItemId,
			);
		case "identify-weapon-scroll":
			return deriveUseIdentifyScrollState(
				state,
				"identify-weapon-scroll",
				targetItemId,
			);
		case "identify-armor-scroll":
			return deriveUseIdentifyScrollState(
				state,
				"identify-armor-scroll",
				targetItemId,
			);
		case "food-detection-scroll":
			return deriveUseFoodDetectionScrollState(state);
		case "scare-monster-scroll":
			return deriveUseScareMonsterScrollState(state);
		case "aggravate-monsters-scroll":
			return deriveUseAggravateMonstersScrollState(state);
		case "food-ration":
		case "fruit":
			return deriveUseFoodState(state, item.kind);
		case "slow-wand":
			return deriveUseSlowWandState(state, direction);
		case "teleport-wand":
			return deriveUseTeleportWandState(state, direction);
		case "magic-missile-wand":
			return deriveUseMagicMissileWandState(state, direction);
		case "polymorph-wand":
			return deriveUsePolymorphWandState(state, direction);
		case "cancellation-wand":
			return deriveUseCancellationWandState(state, direction);
		case "invisibility-wand":
			return deriveUseInvisibilityWandState(state, direction);
		case "drain-life-wand":
			return deriveUseDrainLifeWandState(state, direction);
		case "lightning-wand":
			return deriveUseLightningWandState(state, direction);
		case "cold-wand":
			return deriveUseColdWandState(state, direction);
		case "fire-wand":
			return deriveUseFireWandState(state, direction);
		case "light-wand":
			return deriveUseLightWandState(state, direction);
		case "nothing-wand":
			return deriveUseNothingWandState(state, direction);
		case "teleport-to-wand":
			return deriveUseTeleportToWandState(state, direction);
		case "haste-monster-wand":
			return deriveUseHasteMonsterWandState(state, direction);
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
			return deriveUsePotionState(state, item.kind);
	}
};
