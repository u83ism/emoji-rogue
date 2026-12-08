import {
	ARMOR_CURSE_CHANCE_PERCENT,
	ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT,
	ENCHANT_ARMOR_BONUS,
	ENCHANT_WEAPON_BONUS,
	FOOD_AWFUL_CHANCE_PERCENT,
	FOOD_DROUGHT_FLOOR_LIMIT,
	FOOD_RATION_RESTORE_MAX,
	FOOD_RATION_RESTORE_MIN,
	FOUND_BONUS_ADJUSTMENT_MAX,
	FOUND_BONUS_ADJUSTMENT_MIN,
	HOLD_MONSTER_SCROLL_RANGE,
	PLAYER_MAX_FOOD,
	PLAYER_START_FOOD,
	SLEEP_SCROLL_TURNS_MAX,
	SLEEP_SCROLL_TURNS_MIN,
	WEAPON_CURSE_CHANCE_PERCENT,
	WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT,
} from "../../../../game/balance.ts";
import type { ItemKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";
import { POTION_CATALOG } from "./potionCatalog.ts";
import { RING_CATALOG } from "./ringCatalog.ts";
import { WAND_CATALOG } from "./wandCatalog.ts";

// The scroll, weapon, armor and food rows of the English item catalog,
// composed with POTION_CATALOG, RING_CATALOG and WAND_CATALOG into the full
// Record<ItemKind, ...>. Numbers come interpolated from balance.ts.

export const ITEM_CATALOG: Readonly<Record<ItemKind, ItemText>> = {
	...POTION_CATALOG,
	...RING_CATALOG,
	...WAND_CATALOG,
	"teleport-scroll": {
		catalogName: "scroll of teleportation",
		effect: "Teleports you to a random spot on the level",
	},
	"mapping-scroll": {
		catalogName: "scroll of magic mapping",
		effect:
			"The whole level's layout goes on your map. Secret doors and passages open too",
	},
	"identify-potion-scroll": {
		catalogName: "scroll of identify potion",
		effect:
			"Choose a potion you carry and learn what kind it is (with no potion, it is used up for nothing)",
	},
	"confuse-monster-scroll": {
		catalogName: "scroll of monster confusion",
		effect:
			"Your hands begin to glow red, and the next monster you hit (a throw or a magic missile too) is confused. A confused monster moves at random four times in five, each time with a 1 in 20 chance to come to its senses",
	},
	"sleep-scroll": {
		catalogName: "scroll of sleep",
		effect: `You fall asleep and can't move for ${SLEEP_SCROLL_TURNS_MIN}-${SLEEP_SCROLL_TURNS_MAX} turns`,
	},
	"create-monster-scroll": {
		catalogName: "scroll of create monster",
		effect:
			"A monster of the level appears on one of the 8 squares around you (nothing happens with no room)",
	},
	"identify-scroll-scroll": {
		catalogName: "scroll of identify scroll",
		effect:
			"Choose a scroll you carry and learn what kind it is (wasted with no scroll)",
	},
	"identify-ring-wand-scroll": {
		catalogName: "scroll of identify ring, wand or staff",
		effect:
			"Choose a ring, wand or staff you carry and learn what kind it is and its number (a ring's bonus, a wand's charges) (wasted with neither)",
	},
	"identify-weapon-scroll": {
		catalogName: "scroll of identify weapon",
		effect:
			"Choose a weapon you carry and learn its hit and damage bonus (shown in your pack even unwielded; wasted with no weapon)",
	},
	"identify-armor-scroll": {
		catalogName: "scroll of identify armor",
		effect:
			"Choose an armor you carry and learn its armor value (shown in your pack even unworn; wasted with no armor)",
	},
	"food-detection-scroll": {
		catalogName: "scroll of food detection",
		effect:
			"Shows for that turn where the level's food is (with none, your nose just tingles). Tells you what it is only when there is food",
	},
	"scare-monster-scroll": {
		catalogName: "scroll of scare monster",
		effect:
			"Lying on the floor, no monster can step onto its square, nor attack you standing on it. Read, you only hear maniacal laughter in the distance. Picked up once and dropped, it turns to dust the next time you pick it up. Reading it does not tell you what it is",
	},
	"aggravate-monsters-scroll": {
		catalogName: "scroll of aggravate monsters",
		effect: "Wakes every monster on the level",
	},
	"hold-monster-scroll": {
		catalogName: "scroll of hold monster",
		effect: `Holds the awake monsters within ${HOLD_MONSTER_SCROLL_RANGE} squares in place until they are attacked (with none, it is used up for nothing)`,
	},
	"enchant-weapon-scroll": {
		catalogName: "scroll of enchant weapon",
		effect: `Raises your wielded weapon's hit or damage bonus (half and half) by ${ENCHANT_WEAPON_BONUS} for good and removes its curse (with no weapon wielded, it is used up for nothing)`,
	},
	"enchant-armor-scroll": {
		catalogName: "scroll of enchant armor",
		effect: `Raises your worn armor's armor value by ${ENCHANT_ARMOR_BONUS} for good and removes its curse (with no armor worn, it is used up for nothing)`,
	},
	"protect-armor-scroll": {
		catalogName: "scroll of protect armor",
		effect:
			"Your worn armor can no longer rust (the aquator's rust does nothing; with no armor worn, it is used up for nothing)",
	},
	"remove-curse-scroll": {
		catalogName: "scroll of remove curse",
		effect: "Removes the curse from every weapon, armor and ring you are using",
	},
	weapon: {
		catalogName: "weapon",
		effect: `One of 9 kinds (see the weapons below). Wielded, your attacks deal its dice instead of the bare-handed 1d4. A weapon not wielded can be thrown. Each has its own hit and damage bonus. ${WEAPON_CURSE_CHANCE_PERCENT}% are cursed — they won't come off, and their hit bonus is ${FOUND_BONUS_ADJUSTMENT_MIN}-${FOUND_BONUS_ADJUSTMENT_MAX} lower. ${WEAPON_FOUND_ENCHANTED_CHANCE_PERCENT}% come enchanted, their hit bonus ${FOUND_BONUS_ADJUSTMENT_MIN}-${FOUND_BONUS_ADJUSTMENT_MAX} higher. Either way you only learn it by wielding it`,
	},
	armor: {
		catalogName: "armor",
		effect: `One of 8 kinds (see the armor below). Worn, it gives its kind's armor value, so monsters hit you less (damage is not reduced). ${ARMOR_CURSE_CHANCE_PERCENT}% are cursed — they won't come off, and their armor is ${FOUND_BONUS_ADJUSTMENT_MIN}-${FOUND_BONUS_ADJUSTMENT_MAX} lower. ${ARMOR_FOUND_ENCHANTED_CHANCE_PERCENT}% come enchanted, their armor ${FOUND_BONUS_ADJUSTMENT_MIN}-${FOUND_BONUS_ADJUSTMENT_MAX} higher. Either way you only learn it by wearing it`,
	},
	"food-ration": {
		catalogName: "ration of food",
		effect: `Restores ${FOOD_RATION_RESTORE_MIN}-${FOOD_RATION_RESTORE_MAX} food (up to ${PLAYER_MAX_FOOD}; you start with ${PLAYER_START_FOOD} and use 1 a turn). ${FOOD_AWFUL_CHANCE_PERCENT}% taste awful and give 1 experience. You start with one. After more than ${FOOD_DROUGHT_FLOOR_LIMIT} levels in a row where no food appeared, the next item is always food`,
	},
	fruit: {
		catalogName: "apple",
		effect: `Restores ${FOOD_RATION_RESTORE_MIN}-${FOOD_RATION_RESTORE_MAX} food, like a ration. It never tastes awful and gives no experience (original Rogue's slime-mold)`,
	},
};
