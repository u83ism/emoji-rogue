import {
	BLIND_POTION_DURATION,
	CONFUSION_POTION_DURATION,
	DETECT_MONSTER_POTION_DURATION,
	EXTRA_HEALING_POTION_DICE_SIDES,
	HALLUCINATION_POTION_DURATION,
	HASTE_EXHAUSTION_TURNS_MAX,
	HASTE_POTION_TURNS_MAX,
	HASTE_POTION_TURNS_MIN,
	HEAL_POTION_DICE_SIDES,
	LEVITATION_POTION_DURATION,
	POISON_POTION_STRENGTH_LOSS_MAX,
	SEE_INVISIBLE_POTION_DURATION,
	STRENGTH_POTION_STRENGTH_GAIN,
} from "../../../../game/balance.ts";
import type { PotionKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";

// The potions in the English catalog — composed into ITEM_CATALOG in
// itemCatalog.ts. Numbers come interpolated from balance.ts.

export const POTION_CATALOG: Readonly<Record<PotionKind, ItemText>> = {
	"heal-potion": {
		catalogName: "potion of healing",
		effect: `Heals your level's worth of ${HEAL_POTION_DICE_SIDES}-sided dice of HP. What goes past your max HP is lost, but your max HP rises by 1`,
	},
	"poison-potion": {
		catalogName: "potion of poison",
		effect: `Lowers your strength by 1-${POISON_POTION_STRENGTH_LOSS_MAX} (no damage). Cures hallucination`,
	},
	"gain-strength-potion": {
		catalogName: "potion of gain strength",
		effect: `Raises your strength by ${STRENGTH_POTION_STRENGTH_GAIN} (strength adds to hitting and damage)`,
	},
	"confusion-potion": {
		catalogName: "potion of confusion",
		effect: `For ${CONFUSION_POTION_DURATION} turns you move in random directions`,
	},
	"levitation-potion": {
		catalogName: "potion of levitation",
		effect: `For ${LEVITATION_POTION_DURATION} turns you float over traps`,
	},
	"blindness-potion": {
		catalogName: "potion of blindness",
		effect: `For about ${BLIND_POTION_DURATION} turns you see nothing (nothing new goes on the map). A potion of healing or extra healing cures it`,
	},
	"raise-level-potion": {
		catalogName: "potion of raise level",
		effect: "Raises your level by 1 (without using up experience)",
	},
	"detect-monster-potion": {
		catalogName: "potion of monster detection",
		effect: `For ${DETECT_MONSTER_POTION_DURATION} turns you see monsters out of sight too. Drinking it does not tell you what it is`,
	},
	"hallucination-potion": {
		catalogName: "potion of hallucination",
		effect: `For ${HALLUCINATION_POTION_DURATION} turns monsters look like other monsters (what they are, how strong and how they act stay the same)`,
	},
	"restore-strength-potion": {
		catalogName: "potion of restore strength",
		effect:
			"Brings lowered strength back to its highest so far (a ring of add strength still adds on top)",
	},
	"extra-healing-potion": {
		catalogName: "potion of extra healing",
		effect: `Heals your level times 1d${EXTRA_HEALING_POTION_DICE_SIDES}. Past full, your max HP rises by 1 (2 if far past). Cures blindness and hallucination too`,
	},
	"haste-self-potion": {
		catalogName: "potion of haste self",
		effect: `For ${HASTE_POTION_TURNS_MIN}-${HASTE_POTION_TURNS_MAX} turns you move twice for each monster move. Another while hasted makes you faint from exhaustion for 0-${HASTE_EXHAUSTION_TURNS_MAX} turns and ends the haste`,
	},
	"see-invisible-potion": {
		catalogName: "potion of see invisible",
		effect: `For about ${SEE_INVISIBLE_POTION_DURATION} turns you see invisible monsters (the phantom). Another adds to the time`,
	},
	"magic-detection-potion": {
		catalogName: "potion of magic detection",
		effect:
			"Shows for that turn where the level's magic items are (potions, scrolls, rings, wands, the Amulet, weapons and armor with a bonus) and the monsters carrying them. With none, you just have a strange feeling for a moment. Tells you what it is only when something is found",
	},
};
