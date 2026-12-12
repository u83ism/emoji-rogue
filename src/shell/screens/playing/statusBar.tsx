import { Box, Text } from "ink";
import {
	BLINDNESS_GLYPH,
	CONFUSION_GLYPH,
	DETECT_MONSTER_GLYPH,
	FROZEN_GLYPH,
	HALLUCINATION_GLYPH,
	LEVITATION_GLYPH,
	PARALYSIS_GLYPH,
} from "../../../game/emoji/glyphs.ts";
import { calculatePlayerDefense } from "../../../game/items/equipment/equipmentStats.ts";
import type { GameState } from "../../../game/state.ts";
import type { HungerStage } from "../../../game/turnEnd/hunger.ts";
import type { Wording } from "../../i18n/wording.ts";
import { HpGauge } from "./hpGauge.tsx";

/**
 * The hunger stage by name, as original Rogue's status() shows "Hungry" /
 * "Weak" / "Faint" (the names are in i18n/ja/statusText.ts) — never the
 * food number. Unlike the original, which shows nothing at all while fed,
 * the fed stage's name stays up so the player knows there
 * is hunger to watch (the developer's decision, 2026-12-03); colored only
 * from Hungry on.
 */
const HUNGER_STAGE_STYLES: Readonly<
	Record<HungerStage, { readonly color?: string }>
> = {
	fed: {},
	hungry: { color: "yellow" },
	weak: { color: "redBright" },
	faint: { color: "red" },
};

const HungerStageLabel = ({
	stage,
	wording,
}: {
	readonly stage: HungerStage;
	readonly wording: Wording;
}) => {
	return (
		<Text {...HUNGER_STAGE_STYLES[stage]}>
			🍖 {wording.statusText.HUNGER_STAGE_NAMES[stage]}{" "}
		</Text>
	);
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
	/** Names the chip for React's list key — never shown; the chip itself is its glyph. */
	readonly id: string;
	readonly glyph: string;
	readonly color: string;
	readonly countRemainingTurns: (state: GameState) => number;
}[] = [
	{
		id: "confused",
		glyph: CONFUSION_GLYPH,
		color: "magenta",
		countRemainingTurns: (state) => state.confusedTurnsRemaining,
	},
	{
		id: "levitating",
		glyph: LEVITATION_GLYPH,
		color: "cyan",
		countRemainingTurns: (state) => state.levitationTurnsRemaining,
	},
	{
		id: "blind",
		glyph: BLINDNESS_GLYPH,
		color: "gray",
		countRemainingTurns: (state) => state.blindTurnsRemaining,
	},
	{
		id: "paralyzed",
		glyph: PARALYSIS_GLYPH,
		color: "red",
		countRemainingTurns: (state) =>
			state.frozen ? 0 : state.paralyzedTurnsRemaining,
	},
	{
		/* an ice monster's freeze: the same lost turns, shown as the ice monster itself */
		id: "frozen",
		glyph: FROZEN_GLYPH,
		color: "cyan",
		countRemainingTurns: (state) =>
			state.frozen ? state.paralyzedTurnsRemaining : 0,
	},
	{
		id: "detecting-monsters",
		glyph: DETECT_MONSTER_GLYPH,
		color: "green",
		countRemainingTurns: (state) => state.detectMonstersTurnsRemaining,
	},
	{
		id: "hallucinating",
		glyph: HALLUCINATION_GLYPH,
		color: "magentaBright",
		countRemainingTurns: (state) => state.hallucinatingTurnsRemaining,
	},
];

/**
 * The one-line chrome row ABOVE the map (the 不思議のダンジョン layout):
 * floor, level, HP and its bar (hpGauge.tsx), the hunger stage (only once hungry), strength and armor, gold, and a chip per active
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
export const StatusBar = ({
	state,
	wording,
}: {
	readonly state: GameState;
	readonly wording: Wording;
}) => (
	<Box>
		<Text>{wording.statusText.formatFloorLabel(state.floor)} </Text>
		<Text color="blueBright">
			{wording.statusText.formatLevelLabel(state.playerLevel)}{" "}
		</Text>
		<HpGauge hp={state.playerHp} maxHp={state.playerMaxHp} />
		<Text> </Text>
		<HungerStageLabel stage={state.hungerStage} wording={wording} />
		<Text>
			💪 {wording.statusText.formatPlayerStrength(state)} 🦺{" "}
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
				<Text key={chip.id} color={chip.color}>
					{" "}
					{chip.glyph} ({remaining})
				</Text>
			);
		})}
	</Box>
);
