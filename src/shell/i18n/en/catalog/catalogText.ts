import {
	NOT_RUNNING_HIT_BONUS,
	ROOM_ENEMY_CHANCE_PERCENT_WITH_GOLD,
	ROOM_ENEMY_CHANCE_PERCENT_WITHOUT_GOLD,
	ROOM_GOLD_CHANCE_PERCENT,
	UNARMORED_ARMOR_CLASS,
} from "../../../../game/balance.ts";
import { ENEMY_HP_DICE_SIDES } from "../../../../game/enemies/enemyStats.ts";
import type { SpawnInfo } from "../../../catalog/catalogData.ts";
import type { CatalogText } from "../../../catalog/catalogText.ts";
import { ENEMY_BEHAVIOR } from "./enemyCatalog.ts";
import { ITEM_CATALOG } from "./itemCatalog.ts";
import { TRAP_EFFECTS, TRAP_SPAWN_DESCRIPTION } from "./trapCatalog.ts";

// The catalog in English: the words the in-game encyclopedia is built from
// (catalog/catalog.ts lays them out). Numbers come interpolated from
// balance.ts.

const formatSpawn = (spawn: SpawnInfo): string => {
	switch (spawn.type) {
		case "guaranteed":
			return `${spawn.countPerFloor} per level`;
		case "chance":
			return `${spawn.percent}% per level`;
		case "share":
			return `${spawn.percent.toFixed(1)}% of items`;
	}
};

export const CATALOG_TEXT: CatalogText = {
	page: {
		demoTitle: "emoji-rogue (browser demo)",
		title: "Catalog — emoji-rogue",
		description:
			"Every monster, item and trap of emoji-rogue. The numbers are original Rogue 5.4's own.",
		siteName: "emoji-rogue",
		playLabel: "▶ Play",
		catalogLabel: "Catalog",
	},
	documentTitle: "# emoji-rogue catalog (monsters, items, traps)",
	generatedNote:
		"<!-- GENERATED from src/shell/i18n/en/catalog/ — do not edit by hand -->",
	formatSpawn,
	formatFloorRange: (firstFloor, lastFloor) =>
		lastFloor === undefined
			? `level ${firstFloor} and below`
			: `levels ${firstFloor}-${lastFloor}`,
	enemies: {
		heading: "## Monsters",
		paragraphs: [
			`The numbers are original Rogue 5.4's own. Each monster's HP is its level's worth of ${ENEMY_HP_DICE_SIDES}-sided dice. The lower the AC, the harder it is to hit. An attack has one roll to hit per "/"-separated die each turn, and each hit deals that die's damage (armor makes you harder to hit; it never reduces damage). The experience shown gets a bonus for the monster's HP.`,
			`Each room has a ${ROOM_GOLD_CHANCE_PERCENT}% chance of a gold pile, and a monster with a ${ROOM_ENEMY_CHANCE_PERCENT_WITH_GOLD}% chance in a room with gold, ${ROOM_ENEMY_CHANCE_PERCENT_WITHOUT_GOLD}% without. The deeper the level, the stronger the kinds. Besides, after about 70 turns, every 4 turns there is a 1 in 6 chance of a wandering monster appearing awake in some room you are not in (never in a corridor; it then waits about 70 turns again; the ice monster, thief, nymph, venus flytrap, xeroc and dragon never wander). Room monsters start asleep and may wake each turn when next to you or in sight. The dragon and the nymph always — and the jabberwock 70%, the troll 50%, the medusa 40%, the xeroc and the bear 30%, the griffin and the vampire 20%, the centaur and the orc 15% — carry an item when placed in a room (only on the deepest level reached so far), dropped when killed. When you are frozen, put to sleep or your hunger changes stage, monsters get +${NOT_RUNNING_HIT_BONUS} to hit you until you next recover from being unable to move (original Rogue 5.4's ISRUN; the original also gives it at the start of the game, fixed here as a bug).`,
		],
		columns: [
			"Glyph",
			"Name",
			"Level",
			"AC",
			"Attacks",
			"Exp",
			"Levels",
			"Habits",
		],
		behavior: ENEMY_BEHAVIOR,
	},
	items: {
		heading: "## Items",
		paragraphs: [
			'An item whose "Found as" differs from its name stays unknown until used (or identified). Potions are identified by kind: once known, that kind shows its name for the rest of the game.',
		],
		columns: ["Glyph", "Name", "Kind", "Found as", "Found", "Effect"],
		categoryNames: {
			potion: "Potion",
			scroll: "Scroll",
			wand: "Wand",
			ring: "Ring",
			equipment: "Equipment",
			food: "Food",
		},
		entries: ITEM_CATALOG,
	},
	weapons: {
		heading: "## Weapons",
		paragraphs: [
			'Original Rogue 5.4\'s 9 weapons. "Wielded" is the dice when you hit with it, "Thrown" when thrown from your pack (it flies the chosen way and hits the first monster in its path); bare hands are 1d4. A wielded weapon can\'t be thrown. A thrown weapon is lost on a hit and lands near the monster on a miss. Weapons found several at a time stack in one slot. "Share" is how often a found weapon is that kind. You start wielding a +1,+1 mace, with a +1 short bow and 25-39 arrows.',
		],
		columns: ["Glyph", "Name", "Wielded", "Thrown", "Found at once", "Share"],
		formatHurl: (hurl, launcher, bare) =>
			launcher === undefined
				? hurl
				: `${hurl} (only with a ${launcher} wielded; else ${bare})`,
		formatStack: (stackMin, stackMax) =>
			stackMax > 1 ? `${stackMin}-${stackMax}` : "1",
	},
	armor: {
		heading: "## Armor",
		paragraphs: [
			`Original Rogue 5.4's 8 armors. Armor is ${UNARMORED_ARMOR_CLASS} minus AC; each point lowers monsters' chance to hit by 5 points. Only leather armor never rusts. You start wearing +1 ring mail.`,
		],
		columns: ["Glyph", "Name", "Armor", "AC", "Share", "Note"],
		formatTwinNote: (twinName, worthDifference) =>
			`As good as ${twinName}; ${
				worthDifference > 0
					? "worth more when you bring it home"
					: worthDifference < 0
						? "worth less when you bring it home"
						: "worth the same when you bring it home"
			}`,
	},
	traps: {
		heading: "## Traps",
		paragraphs: [
			"A trap is unseen until stepped on, and is gone once sprung. No trap springs while you levitate. Traps are only placed inside rooms (away from the doorways).",
		],
		columns: ["Glyph", "Name", "Found", "Effect"],
		effects: TRAP_EFFECTS,
		spawnDescription: TRAP_SPAWN_DESCRIPTION,
	},
	reading: {
		glyphColumn: "Glyph",
		nameColumn: "Name",
		descriptionColumns: ["Habits", "Effect", "Note"],
		sectionSuffixes: [],
	},
};
