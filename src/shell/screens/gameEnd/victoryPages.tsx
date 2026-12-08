import { Box, Text } from "ink";
import { IDENTIFIABLE_ITEM_KINDS } from "../../../game/events.ts";
import { toInventoryLetter } from "../../../game/inventoryKeymap.ts";
import { AMULET_WORTH, listItemSales } from "../../../game/score.ts";
import type { GameState } from "../../../game/state.ts";
import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";

// A win's two pages (original Rogue's total_winner()): the congratulations,
// then what the pack sold for — every item shown for what it really is,
// since selling reveals it — with the purse and the total, the score.

const BANNER_GLYPHS = ["💎", "💰"] as const;
const BANNER_CELLS = 16;
const WORTH_COLUMNS = 6;
/** Sale lines per column before the list goes on in a second one. */
const SALES_PER_COLUMN = 15;

const buildBanner = (profile: TerminalProfile): string =>
	Array.from({ length: BANNER_CELLS }, (_, index) =>
		formatGlyphForTerminal(
			BANNER_GLYPHS[index % BANNER_GLYPHS.length] ?? "",
			profile,
		),
	).join("");

export const VictoryPage = ({
	terminalProfile,
	wording,
}: {
	readonly terminalProfile: TerminalProfile;
	readonly wording: Wording;
}) => (
	<Box flexDirection="column" alignItems="center">
		<Text>{buildBanner(terminalProfile)}</Text>
		<Box marginY={1}>
			<Text bold color="yellow">
				{wording.gameEndText.VICTORY_HEADLINE}
			</Text>
		</Box>
		{wording.gameEndText.VICTORY_LINES.map((line, index) => (
			// biome-ignore lint/suspicious/noArrayIndexKey: fixed lines, never reordered
			<Text key={index}>{line || " "}</Text>
		))}
		<Box marginTop={1}>
			<Text>{buildBanner(terminalProfile)}</Text>
		</Box>
	</Box>
);

const formatSaleLine = (prefix: string, worth: number, name: string): string =>
	`${prefix} ${String(worth).padStart(WORTH_COLUMNS)}  ${name}`;

/** Every line of the sale list, total_winner()'s order: the pack, then the purse. */
export const listSaleLines = (
	state: GameState,
	wording: Wording,
): readonly string[] => {
	const { AMULET_NAME, PURSE_LABEL } = wording.gameEndText;
	const everyItemId = state.inventory.map((item) => item.itemId);
	return [
		...listItemSales(state).map((sale, index) =>
			formatSaleLine(
				`${toInventoryLetter(index)})`,
				sale.worth,
				wording.inventoryText.formatHeldItemLabel(
					sale.item,
					IDENTIFIABLE_ITEM_KINDS,
					state.appearances,
					everyItemId,
				),
			),
		),
		...(state.hasAmulet
			? [formatSaleLine("  ", AMULET_WORTH, AMULET_NAME)]
			: []),
		formatSaleLine("  ", state.goldCollected, PURSE_LABEL),
	];
};

const chunkLines = (lines: readonly string[]): readonly (readonly string[])[] =>
	Array.from(
		{ length: Math.ceil(lines.length / SALES_PER_COLUMN) },
		(_, index) =>
			lines.slice(index * SALES_PER_COLUMN, (index + 1) * SALES_PER_COLUMN),
	);

export const SalesPage = ({
	state,
	score,
	wording,
}: {
	readonly state: GameState;
	readonly score: number;
	readonly wording: Wording;
}) => (
	<Box flexDirection="column" alignItems="center">
		<Text bold>{wording.gameEndText.SALES_TITLE}</Text>
		<Box marginTop={1} columnGap={4}>
			{chunkLines(listSaleLines(state, wording)).map((column) => (
				<Box key={column[0]} flexDirection="column">
					{column.map((line) => (
						<Text key={line}>{line}</Text>
					))}
				</Box>
			))}
		</Box>
		<Box marginTop={1}>
			<Text bold color="yellow">
				{wording.gameEndText.formatSalesTotal(score)}
			</Text>
		</Box>
	</Box>
);
