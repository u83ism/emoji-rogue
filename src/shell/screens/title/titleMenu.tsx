import { Box, Text } from "ink";
import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import type { TitleMenuItem } from "./titleSteps.ts";

// The title's menu: each item behind its emoji, grouped by what it is for —
// the adventure, things to look at, and the rest — with a rule between the
// groups. No border: an emoji inside an Ink border risks Ink and the
// terminal counting its width differently and pushing the right edge out.

type TitleMenuGroup = "adventure" | "browse" | "other";

/** Emoji without a variation selector (U+FE0F), whose width terminals agree on. */
const TITLE_MENU_GLYPHS: Readonly<Record<TitleMenuItem, string>> = {
	new: "🚪",
	continue: "🔖",
	manual: "🎮",
	catalog: "📖",
	ranking: "🏆",
	replay: "📼",
	language: "🌐",
	license: "📄",
	exit: "👋",
};

const TITLE_MENU_GROUPS: Readonly<Record<TitleMenuItem, TitleMenuGroup>> = {
	new: "adventure",
	continue: "adventure",
	manual: "browse",
	catalog: "browse",
	ranking: "browse",
	replay: "browse",
	language: "other",
	license: "other",
	exit: "other",
};

const RULE = "─".repeat(16);
const RULE_COLOR = "#78644a";
const IDLE_ITEM_COLOR = "#8c8ca0";

/** Whether a rule goes above the item at `index`: the group changes there. */
export const hasRuleAbove = (
	items: readonly TitleMenuItem[],
	index: number,
): boolean => {
	const item = items[index];
	const previous = items[index - 1];
	return (
		item !== undefined &&
		previous !== undefined &&
		TITLE_MENU_GROUPS[item] !== TITLE_MENU_GROUPS[previous]
	);
};

export interface TitleMenuProps {
	readonly items: readonly TitleMenuItem[];
	readonly cursor: number;
	/** The selected item's color, pulsing with the title's clock. */
	readonly selectedColor: string;
	readonly terminalProfile: TerminalProfile;
	readonly wording: Wording;
}

export const TitleMenu = ({
	items,
	cursor,
	selectedColor,
	terminalProfile,
	wording,
}: TitleMenuProps) => {
	const { TITLE_MENU_LABELS } = wording.titleText;
	return (
		<Box flexDirection="column">
			{items.map((item, index) => {
				const label = `${formatGlyphForTerminal(TITLE_MENU_GLYPHS[item], terminalProfile)} ${TITLE_MENU_LABELS[item]}`;
				return (
					<Box key={item} flexDirection="column">
						{hasRuleAbove(items, index) && (
							<Text color={RULE_COLOR}>{RULE}</Text>
						)}
						{index === cursor ? (
							<Text bold color={selectedColor}>
								{`» ${label} «`}
							</Text>
						) : (
							<Text color={IDLE_ITEM_COLOR}>{`  ${label}`}</Text>
						)}
					</Box>
				);
			})}
		</Box>
	);
};
