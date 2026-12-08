import {
	calculateGoldAmountMax,
	GOLD_AMOUNT_MIN,
	ICE_MONSTER_FREEZE_TURNS_MAX,
	ICE_MONSTER_FREEZE_TURNS_MIN,
	PARALYSIS_DEATH_TURNS,
	THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME,
	VITALITY_DRAIN_CHANCE_PERCENT,
} from "../../../../game/balance.ts";
import { ERRATIC_MOVE_CHANCE_PERCENT } from "../../../../game/enemies/turn/enemyFlight.ts";
import type { EnemyKind } from "../../../../game/events.ts";

// The monsters' habits in the English catalog — only what a kind does
// that its numbers don't show. Numbers come interpolated from balance.ts.

/** One gold pile — the amount grows with the floor, so it is stated as the level-1 range plus the per-level step. */
const GOLD_PILE_RANGE = `${GOLD_AMOUNT_MIN}-${calculateGoldAmountMax(1)} gold on level 1, the top rising by ${calculateGoldAmountMax(2) - calculateGoldAmountMax(1)} each level down`;

export const ENEMY_BEHAVIOR: Readonly<Record<EnemyKind, string>> = {
	zombie:
		"Nothing special. Chases you once it sees you and attacks when next to you",
	bat: `Flies, moving twice a turn while away from you — but each move has a ${ERRATIC_MOVE_CHANCE_PERCENT.bat}% chance to be one random step instead of chasing or attacking`,
	thief: `A hit steals gold and the thief vanishes (${GOLD_PILE_RANGE}; on bad luck ${THIEF_GOLD_ROLLS_ON_SAVE_OUTCOME} times that — the higher your level, the more likely the smaller sum). Killed before it steals, it drops gold instead (only on the deepest level you have reached)`,
	nymph:
		"A hit (doing no damage) steals one magic item you are not using — a potion, scroll, wand or ring, or a weapon or armor with a bonus — and she vanishes. With nothing to steal, she stays",
	aquator:
		"A hit does no damage but rusts your worn armor, lowering its armor by 1 (never below 0; a scroll of protect armor stops it)",
	orc: "Greedy: once seen it always wakes (even through a ring of stealth) and goes to guard the gold in your room",
	dragon:
		"The strongest, found only deep down. Attacks three times a turn. In line with you (straight or diagonal) within 6 squares in the same room or corridor, it breathes flame one time in five (6d6; the flame bounces off walls and hits other monsters on the way back; a save against magic dodges it)",
	yeti: "Nothing special. Attacks twice a turn",
	snake: "Nothing special",
	vampire: `A hit has a ${VITALITY_DRAIN_CHANCE_PERCENT.vampire}% chance to drain 1-3 of your max HP and HP for good`,
	scorpion: "A hit lowers your strength by 1 if you fail a save against poison",
	emu: "Nothing special",
	kestrel: "Flies, moving twice a turn while away from you",
	hobgoblin: "Nothing special. Hits hard early on",
	centaur: "Nothing special. Attacks three times a turn",
	quagga: "Nothing special. Attacks twice a turn",
	rhinoceros:
		"Nothing special, but very well armored; attacks three times a turn",
	jabberwock:
		"Nothing special, but the highest level of all; attacks twice a turn",
	griffin:
		"Nothing special. Attacks twice a turn. Flies, moving twice a turn while away from you",
	troll: "Nothing special. Attacks three times a turn",
	"ice-monster": `A hit does no damage but freezes you for ${ICE_MONSTER_FREEZE_TURNS_MIN}-${ICE_MONSTER_FREEZE_TURNS_MAX} turns. Frozen again while frozen, the turns add up, and past ${PARALYSIS_DEATH_TURNS} in all you freeze to death`,
	"venus-flytrap":
		"Never moves; attacks only while next to you. Once it hits, it holds you: you can't walk anywhere (trying still takes the turn; you can attack). Damage is 1 on the first hit and 1 more with each hit, and even on a turn it misses you take the damage built up so far. Killing it or getting away (a teleport) frees you",
	medusa:
		"Awake, it gazes at you once when you meet in a lit room or it comes next to you; failing a save against magic confuses you for about 20 turns (not while you are blind or hallucinating). Attacks three times a turn",
	phantom: `Invisible: unseen until next to you (except under a potion of monster detection). Each move has a ${ERRATIC_MOVE_CHANCE_PERCENT.phantom}% chance to be one random step instead of chasing or attacking`,
	wraith: `A hit has a ${VITALITY_DRAIN_CHANCE_PERCENT.wraith}% chance to drain a level and 1-10 of your max HP and HP for good (with no experience left, you die)`,
	xeroc:
		"Born disguised as an item, the stairs or gold (the Amulet too from level 26), and unknown until you fight it (blind, not even then). A wand of cancellation reveals it",
};
