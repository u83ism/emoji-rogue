import {
	LIGHT_WAND_CHARGES_MAX,
	LIGHT_WAND_CHARGES_MIN,
	MAGIC_MISSILE_DAMAGE_BONUS,
	MAGIC_MISSILE_DAMAGE_DICE,
	WAND_CHARGES_MAX,
	WAND_CHARGES_MIN,
} from "../../../../game/balance.ts";
import type { WandKind } from "../../../../game/events.ts";
import type { ItemText } from "../../../catalog/catalogText.ts";

// The wands in the English catalog — composed into ITEM_CATALOG in
// itemCatalog.ts. Numbers come interpolated from balance.ts.

/** How many zaps a found wand holds — appended to every wand's effect. */
const WAND_CHARGES_TEXT = `It holds ${WAND_CHARGES_MIN}-${WAND_CHARGES_MAX} charges; once empty, zapping does nothing (the wand stays)`;

export const WAND_CATALOG: Readonly<Record<WandKind, ItemText>> = {
	"slow-wand": {
		catalogName: "wand of slow monster",
		effect: `Zapped in a direction, slows the first monster hit for good (it moves every other turn). A hasted monster just loses its haste. ${WAND_CHARGES_TEXT}`,
	},
	"teleport-wand": {
		catalogName: "wand of teleport away",
		effect: `Zapped in a direction, sends the first monster hit to a random spot on the level. ${WAND_CHARGES_TEXT}`,
	},
	"magic-missile-wand": {
		catalogName: "wand of magic missile",
		effect: `Fired in a direction, the first monster hit takes ${MAGIC_MISSILE_DAMAGE_DICE.count}d${MAGIC_MISSILE_DAMAGE_DICE.sides}+${MAGIC_MISSILE_DAMAGE_BONUS} (plus strength and your weapon's damage bonus), never missing. A monster that saves against magic makes it vanish. ${WAND_CHARGES_TEXT}`,
	},
	"haste-monster-wand": {
		catalogName: "wand of haste monster",
		effect: `Zapped in a direction, hastes the first monster hit (it moves twice a turn). A slowed monster just loses its slowness. Zapping does not tell you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"teleport-to-wand": {
		catalogName: "wand of teleport to",
		effect: `Zapped in a direction, pulls the first monster hit next to you on that side (it wakes and comes at you). Zapping does not tell you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"nothing-wand": {
		catalogName: "wand of nothing",
		effect: `Nothing happens (only a charge is used). Zapping does not tell you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"light-wand": {
		catalogName: "wand of light",
		effect: `Lights the room you are in, so all of it stays in view from then on (its monsters may wake, as when you walk in). In a corridor it glows and fades. Zapping tells you what it is. It holds ${LIGHT_WAND_CHARGES_MIN}-${LIGHT_WAND_CHARGES_MAX} charges`,
	},
	"fire-wand": {
		catalogName: "wand of fire",
		effect: `Shoots flame in a direction. It flies 6 squares and bounces off walls; a monster it hits (missed on a save against magic) takes 6d6 plus your strength bonus. No use on the dragon. The flame can bounce back onto you (dodged on a save, 6d6). Zapping tells you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"cold-wand": {
		catalogName: "wand of cold",
		effect: `Shoots a bolt of cold in a direction. It flies 6 squares and bounces off walls; a monster it hits (missed on a save against magic) takes 6d6 plus your strength bonus. It can bounce back onto you (dodged on a save, 6d6). Zapping tells you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"lightning-wand": {
		catalogName: "wand of lightning",
		effect: `Shoots lightning in a direction. It flies 6 squares and bounces off walls; a monster it hits (missed on a save against magic) takes 6d6 plus your strength bonus. It can bounce back onto you (dodged on a save, 6d6). Zapping tells you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"drain-life-wand": {
		catalogName: "wand of drain life",
		effect: `You lose half your HP, and the monsters in the same room or corridor share it out as damage (the ones it kills count as your kills). With no monster nothing happens; it can't be used below 2 HP. Zapping does not tell you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"invisibility-wand": {
		catalogName: "wand of invisibility",
		effect: `Zapped in a direction, makes the first monster hit invisible (unseen without see invisible; it does not wake). Zapping does not tell you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"cancellation-wand": {
		catalogName: "wand of cancellation",
		effect: `Zapped in a direction, takes away all the first monster hit's special powers (special attacks, gaze, flame, disguise, invisibility). It does not wake. Zapping does not tell you what it is. ${WAND_CHARGES_TEXT}`,
	},
	"polymorph-wand": {
		catalogName: "wand of polymorph",
		effect: `Zapped in a direction, turns the first monster hit into a random one of the 26 kinds (reborn at the level's strength, asleep, keeping what it carries). You learn what it is if you see the change. ${WAND_CHARGES_TEXT}`,
	},
};
