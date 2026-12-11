import { Box, Text } from "ink";
import { findThrowShortcutItem } from "../../game/items/throwShortcut.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import type { Wording } from "../i18n/wording.ts";
import { ROWS_PER_COLUMN } from "./inventoryPhase.ts";

// The rows the inventory overlay's menus are built from: a cursor row, an
// item's label, and the two-column list of held items. Split out of
// inventoryOverlay.tsx, which keeps choosing what each phase shows.

const CURSOR_COLOR = "cyanBright";

/** One menu row: the cursor's row is marked and bright, the title menu's » convention. */
export const CursorRow = ({
	text,
	isSelected,
}: {
	readonly text: string;
	readonly isSelected: boolean;
}) =>
	isSelected ? (
		<Text bold color={CURSOR_COLOR}>{`» ${text}`}</Text>
	) : (
		<Text>{`  ${text}`}</Text>
	);

/** A held item's label, as its row and the prompts name it. */
export const formatItemLabel = (
	item: HeldItem,
	state: GameState,
	wording: Wording,
): string =>
	wording.inventoryText.formatHeldItemLabel(
		item,
		state.identifiedItemKinds,
		state.appearances,
		state.knownItemIds,
		state.itemNicknames,
	);

/** A row's label: the item's, and "(tで投げる)" after the weapon the `t` key throws (items/throwShortcut.ts). */
const formatRowLabel = (
	item: HeldItem,
	state: GameState,
	wording: Wording,
): string =>
	findThrowShortcutItem(state)?.itemId === item.itemId
		? `${formatItemLabel(item, state, wording)}${wording.inventoryText.THROW_SHORTCUT_SUFFIX}`
		: formatItemLabel(item, state, wording);

/**
 * A row list of held items, column-major: rows past ROWS_PER_COLUMN flow
 * into a second column so a full pack never outgrows the overlay's fixed
 * height. `cursor` indexes `items` (rowCursor.ts's calculateRowCursor).
 */
export const HeldItemRowList = ({
	items,
	cursor,
	state,
	wording,
}: {
	readonly items: readonly HeldItem[];
	readonly cursor: number;
	readonly state: GameState;
	readonly wording: Wording;
}) => (
	<Box flexDirection="row">
		{[0, ROWS_PER_COLUMN].map((columnStart) => (
			<Box key={columnStart} flexDirection="column" width="50%">
				{items
					.slice(columnStart, columnStart + ROWS_PER_COLUMN)
					.map((item, rowIndex) => (
						<CursorRow
							key={item.itemId}
							text={formatRowLabel(item, state, wording)}
							isSelected={columnStart + rowIndex === cursor}
						/>
					))}
			</Box>
		))}
	</Box>
);
