import { Box, Text } from "ink";
import { IDENTIFIABLE_ITEM_KINDS } from "../../../game/events.ts";
import { toInventoryLetter } from "../../../game/inventoryKeymap.ts";
import { AMULET_WORTH, listItemSales } from "../../../game/score.ts";
import type { GameState } from "../../../game/state.ts";
import type { Wording } from "../../i18n/wording.ts";
import { calculateTextWidth } from "../textPages/pagination.ts";
import {
	formatCenteredRevealedText,
	formatRevealedText,
	toReveal,
} from "./reveal.ts";

// A win's second page (original Rogue's total_winner()): what the pack sold
// for — every item shown for what it really is, since selling reveals it —
// with the purse and the total, the score. The words come in from the
// top-left (reveal.ts).

const WORTH_COLUMNS = 6;
/** Sale lines per column before the list goes on in a second one. */
const SALES_PER_COLUMN = 15;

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

const COLUMN_GAP = 4;

export const SalesPage = ({
	state,
	score,
	wording,
	revealProgress,
}: {
	readonly state: GameState;
	readonly score: number;
	readonly wording: Wording;
	readonly revealProgress: number;
}) => {
	const columns = chunkLines(listSaleLines(state, wording));
	const columnWidths = columns.map((column) =>
		Math.max(...column.map(calculateTextWidth)),
	);
	const listWidth =
		columnWidths.reduce((sum, columnWidth) => sum + columnWidth, 0) +
		COLUMN_GAP * (columns.length - 1);
	const title = wording.gameEndText.SALES_TITLE;
	const total = wording.gameEndText.formatSalesTotal(score);
	const width = Math.max(
		listWidth,
		calculateTextWidth(title),
		calculateTextWidth(total),
	);
	/* title, blank, the list, blank, total */
	const totalRow = Math.min(columns[0]?.length ?? 0, SALES_PER_COLUMN) + 3;
	const reveal = toReveal(revealProgress, { width, height: totalRow + 1 });
	const listLeft = Math.floor((width - listWidth) / 2);
	const toColumnLeft = (columnIndex: number): number =>
		listLeft +
		columnWidths
			.slice(0, columnIndex)
			.reduce((sum, columnWidth) => sum + columnWidth + COLUMN_GAP, 0);
	return (
		<Box flexDirection="column" alignItems="center">
			<Text bold>{formatCenteredRevealedText(title, width, 0, reveal)}</Text>
			<Box marginTop={1} columnGap={COLUMN_GAP}>
				{columns.map((column, columnIndex) => (
					<Box key={column[0]} flexDirection="column">
						{column.map((line, row) => (
							<Text key={line}>
								{formatRevealedText(
									line,
									toColumnLeft(columnIndex),
									row + 2,
									reveal,
								)}
							</Text>
						))}
					</Box>
				))}
			</Box>
			<Box marginTop={1}>
				<Text bold color="yellow">
					{formatCenteredRevealedText(total, width, totalRow, reveal)}
				</Text>
			</Box>
		</Box>
	);
};
