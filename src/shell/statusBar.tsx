import { Box, Text } from "ink";
import {
	BLINDNESS_GLYPH,
	CONFUSION_GLYPH,
	DETECT_MONSTER_GLYPH,
	FROZEN_GLYPH,
	HALLUCINATION_GLYPH,
	LEVITATION_GLYPH,
	PARALYSIS_GLYPH,
} from "../game/emoji/glyphs.ts";
import { calculatePlayerDefense } from "../game/items/equipment/equipmentStats.ts";
import type { GameState } from "../game/state.ts";
import type { HungerStage } from "../game/turnEnd/hunger.ts";
import { formatPlayerStrength } from "./inventory/inventoryLabels.ts";

const LOW_HP_THRESHOLD = 3;

/**
 * The hunger stage by name, as original Rogue's status() shows "Hungry" /
 * "Weak" / "Faint" — never the food number. Unlike the original, which
 * shows nothing at all while fed, "普通" stays up so the player knows there
 * is hunger to watch (the developer's decision, 2026-12-03); colored only
 * from Hungry on.
 */
const HUNGER_STAGE_LABELS: Readonly<
	Record<
		HungerStage,
		{ readonly text: string; readonly style: { readonly color?: string } }
	>
> = {
	fed: { text: "普通", style: {} },
	hungry: { text: "空腹", style: { color: "yellow" } },
	weak: { text: "衰弱", style: { color: "redBright" } },
	faint: { text: "飢餓", style: { color: "red" } },
};

const HungerStageLabel = ({ stage }: { readonly stage: HungerStage }) => {
	const label = HUNGER_STAGE_LABELS[stage];
	return <Text {...label.style}>🍖 {label.text} </Text>;
};

/**
 * One chip per temporary status, shown only while its counter is positive.
 * Adding a status is one entry here (same table idiom as balance.ts's
 * ENEMY_MAX_HP), not another copy-pasted conditional block.
 *
 * Glyphs are dedicated per-status (not reused item glyphs like 🍖/🦺 below):
 * the potions that cause these statuses all share 💊 while unidentified, so
 * there is no source icon to mirror. Chosen per docs/emoji-policy.md's
 * criteria + milestone 74: 💫 confusion (manga convention for dizziness,
 * not the ZWJ 😵‍💫 variant), 🪽 levitation, 🙈 blindness (passive "made
 * unable to see" — rejected 🫣, whose peeking implies an active choice to
 * look; also rejected the real-world accessibility glyph 🦯 as tonally
 * mismatched for a comedic temporary debuff), ⚡ paralysis (freed up by the
 * scroll-glyph unification in milestone 72), 🔭 detect-monster (👁️ was the
 * intuitive pick but needs VS16, so it's excluded).
 */
const STATUS_CHIPS: readonly {
	readonly label: string;
	readonly glyph: string;
	readonly color: string;
	readonly countRemainingTurns: (state: GameState) => number;
}[] = [
	{
		label: "混乱中",
		glyph: CONFUSION_GLYPH,
		color: "magenta",
		countRemainingTurns: (state) => state.confusedTurnsRemaining,
	},
	{
		label: "浮遊中",
		glyph: LEVITATION_GLYPH,
		color: "cyan",
		countRemainingTurns: (state) => state.levitationTurnsRemaining,
	},
	{
		label: "盲目",
		glyph: BLINDNESS_GLYPH,
		color: "gray",
		countRemainingTurns: (state) => state.blindTurnsRemaining,
	},
	{
		label: "麻痺",
		glyph: PARALYSIS_GLYPH,
		color: "red",
		countRemainingTurns: (state) =>
			state.frozen ? 0 : state.paralyzedTurnsRemaining,
	},
	{
		/* an ice monster's freeze: the same lost turns, shown as the ice monster itself */
		label: "凍結",
		glyph: FROZEN_GLYPH,
		color: "cyan",
		countRemainingTurns: (state) =>
			state.frozen ? state.paralyzedTurnsRemaining : 0,
	},
	{
		label: "索敵中",
		glyph: DETECT_MONSTER_GLYPH,
		color: "green",
		countRemainingTurns: (state) => state.detectMonstersTurnsRemaining,
	},
	{
		label: "幻覚中",
		glyph: HALLUCINATION_GLYPH,
		color: "magentaBright",
		countRemainingTurns: (state) => state.hallucinatingTurnsRemaining,
	},
];

/**
 * The one-line chrome row ABOVE the map (the 不思議のダンジョン layout):
 * floor, level, HP, the hunger stage (only once hungry), strength and armor, gold, and a chip per active
 * temporary status. Chrome emoji are allowed under the same stability bar as
 * map tiles — single codepoint, no variation selector, East Asian Width
 * Wide, verified on a real terminal (milestone 68 amended milestone 5's
 * blanket "no emoji in chrome" rule; 💰 was the precedent). 🍖/🦺 deliberately
 * reuse the food/armor item glyphs: the pickup and the number it moves
 * share a face. Floor ("1F") and level ("Lv.") stay text — their emoji
 * candidates were either unstable (🪜) or colliding with map glyphs (🔽).
 * HP moved from text to 💓 in milestone 74, once docs/emoji-policy.md's
 * Unicode ceiling research turned up a VS16-free red heart (❤️, milestone
 * 68's original candidate, needs one and was rejected for it).
 */
export const StatusBar = ({ state }: { readonly state: GameState }) => (
	<Box>
		<Text>{state.floor}F </Text>
		<Text color="blueBright">Lv.{state.playerLevel} </Text>
		<Text color={state.playerHp <= LOW_HP_THRESHOLD ? "red" : "green"}>
			💓 {state.playerHp}/{state.playerMaxHp}
		</Text>
		<Text> </Text>
		<HungerStageLabel stage={state.hungerStage} />
		<Text>
			💪 {formatPlayerStrength(state)} 🦺{" "}
			{calculatePlayerDefense(state.inventory)}
		</Text>
		<Text> </Text>
		<Text color="yellow">💰 {state.goldCollected}</Text>
		{STATUS_CHIPS.map((chip) => {
			const remaining = chip.countRemainingTurns(state);
			if (remaining <= 0) {
				return null;
			}
			return (
				<Text key={chip.label} color={chip.color}>
					{" "}
					{chip.glyph} ({remaining})
				</Text>
			);
		})}
	</Box>
);
