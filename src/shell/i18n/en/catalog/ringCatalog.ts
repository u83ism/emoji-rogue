import {
	RING_FOOD_USE,
	RING_REGEN_AMOUNT,
	TELEPORTATION_RING_CHANCE_DENOMINATOR,
} from "../../../../game/balance.ts";
import type { RingKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";

// The rings in the English catalog — composed into ITEM_CATALOG in
// itemCatalog.ts. Numbers come interpolated from balance.ts.

/** The value roll every valued ring shares (original Rogue's new_thing()). */
const VALUED_RING_NOTE =
	"Its value is +1 or +2, or one time in three -1 and cursed";

export const RING_CATALOG: Readonly<Record<RingKind, ItemText>> = {
	"regeneration-ring": {
		catalogName: "ring of regeneration",
		effect: `While worn, you heal ${RING_REGEN_AMOUNT} HP every turn, but use ${RING_FOOD_USE["regeneration-ring"]} more food a turn (gone when taken off)`,
	},
	"sustenance-ring": {
		catalogName: "ring of slow digestion",
		effect:
			"While worn, half the turns use no food (gone when taken off; no help while fainted from hunger)",
	},
	"stealth-ring": {
		catalogName: "ring of stealth",
		effect: `While worn, monsters don't wake as you come near (except the greedy orc), but you use ${RING_FOOD_USE["stealth-ring"]} more food a turn (gone when taken off)`,
	},
	"aggravate-monster-ring": {
		catalogName: "ring of aggravate monster",
		effect:
			"A bad ring: putting it on wakes every monster on the level. Always cursed — it won't come off until the curse is removed",
	},
	"protection-ring": {
		catalogName: "ring of protection",
		effect: `While worn, your AC improves by its value (monsters hit less) and saves against magic get 5% easier per point. ${VALUED_RING_NOTE}. Uses 1 more food a turn`,
	},
	"add-strength-ring": {
		catalogName: "ring of add strength",
		effect: `Raises your strength by its value while worn. ${VALUED_RING_NOTE}. Uses 1 more food a turn`,
	},
	"sustain-strength-ring": {
		catalogName: "ring of sustain strength",
		effect:
			"While worn, poison, the scorpion and the dart trap can't lower your strength. Uses 1 more food a turn",
	},
	"adornment-ring": {
		catalogName: "ring of adornment",
		effect: "Does nothing at all",
	},
	"dexterity-ring": {
		catalogName: "ring of dexterity",
		effect: `While worn, hitting with a wielded weapon gets its value more to hit (not bare hands or throws). ${VALUED_RING_NOTE}. Uses 1 more food about every 3 turns`,
	},
	"increase-damage-ring": {
		catalogName: "ring of increase damage",
		effect: `While worn, hitting with a wielded weapon does its value more damage (not bare hands or throws). ${VALUED_RING_NOTE}. Uses 1 more food about every 3 turns`,
	},
	"teleportation-ring": {
		catalogName: "ring of teleportation",
		effect: `While worn, each turn has a 1 in ${TELEPORTATION_RING_CHANCE_DENOMINATOR} chance to throw you somewhere on the level. Always cursed — it won't come off until the curse is removed`,
	},
	"maintain-armor-ring": {
		catalogName: "ring of maintain armor",
		effect:
			"While worn, the aquator and the rust trap can't rust your armor. Uses 1 more food a turn",
	},
	"searching-ring": {
		catalogName: "ring of searching",
		effect:
			"While worn, you search around you every turn by yourself (as `s`). Uses 1 more food about every 3 turns",
	},
	"see-invisible-ring": {
		catalogName: "ring of see invisible",
		effect:
			"While worn, you see invisible monsters (the phantom). Uses 1 more food about every 5 turns",
	},
};
