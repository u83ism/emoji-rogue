import { Box, Text } from "ink";
import {
	filterScrollTargets,
	hasDirectionPrompt,
	listItemVerbs,
} from "../../game/inventoryKeymap.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import {
	formatHeldItemLabel,
	formatInventoryTitle,
	formatItemVerbLabel,
} from "../i18n/ja/inventoryText.ts";
import {
	INVENTORY_EMPTY_MESSAGE,
	ITEM_TARGET_PROMPT,
	ITEM_VERB_HINT,
	THROW_DIRECTION_PROMPT,
	ZAP_DIRECTION_PROMPT,
} from "../i18n/ja/systemMessages.ts";
import { type InventoryPhase, ROWS_PER_COLUMN } from "./inventoryPhase.ts";

const CURSOR_COLOR = "cyanBright";

/** One menu row: the cursor's row is marked and bright, the title menu's » convention. */
const CursorRow = ({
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

const formatItemLabel = (item: HeldItem, state: GameState): string =>
	formatHeldItemLabel(
		item,
		state.identifiedItemKinds,
		state.appearances,
		state.knownItemIds,
	);

/**
 * A row list of held items, column-major: rows past ROWS_PER_COLUMN flow
 * into a second column so a full pack never outgrows the overlay's fixed
 * height. `cursor` indexes `items` (inventorySteps.ts's calculateRowCursor).
 */
const HeldItemRowList = ({
	items,
	cursor,
	state,
}: {
	readonly items: readonly HeldItem[];
	readonly cursor: number;
	readonly state: GameState;
}) => (
	<Box flexDirection="row">
		{[0, ROWS_PER_COLUMN].map((columnStart) => (
			<Box key={columnStart} flexDirection="column" width="50%">
				{items
					.slice(columnStart, columnStart + ROWS_PER_COLUMN)
					.map((item, rowIndex) => (
						<CursorRow
							key={item.itemId}
							text={formatItemLabel(item, state)}
							isSelected={columnStart + rowIndex === cursor}
						/>
					))}
			</Box>
		))}
	</Box>
);

/**
 * The held-items panel opened with `i`. Shown INSTEAD of the map (milestone
 * 70, 不思議のダンジョン style). Every choice is a cursor menu (2026-12-06,
 * replacing the a-z letters): the pack → what to do with the chosen item →
 * for the identify scroll, which potion; a throw or a wand then asks a
 * direction. Which phase is showing lives in the shell (inventoryPhase.ts),
 * never in GameState.
 */
export const InventoryOverlay = ({
	state,
	phase,
}: {
	readonly state: GameState;
	readonly phase: InventoryPhase;
}) => {
	switch (phase.kind) {
		case "closed":
			return null;
		case "list":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>{formatInventoryTitle(state.inventory.length)}</Text>
					{state.inventory.length === 0 ? (
						<Text>{INVENTORY_EMPTY_MESSAGE}</Text>
					) : (
						<HeldItemRowList
							items={state.inventory}
							cursor={phase.cursor}
							state={state}
						/>
					)}
				</Box>
			);
		case "verbs":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>{formatItemLabel(phase.item, state)}</Text>
					{listItemVerbs(phase.item).map((verb, index) => (
						<CursorRow
							key={verb}
							text={formatItemVerbLabel(verb, phase.item)}
							isSelected={index === phase.cursor}
						/>
					))}
					<Text dimColor>{ITEM_VERB_HINT}</Text>
				</Box>
			);
		case "targets":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>{ITEM_TARGET_PROMPT}</Text>
					<HeldItemRowList
						items={
							filterScrollTargets(phase.verbs.item.kind, state.inventory) ?? []
						}
						cursor={phase.cursor}
						state={state}
					/>
				</Box>
			);
		case "direction":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>{formatItemLabel(phase.verbs.item, state)}</Text>
					<Text>
						{hasDirectionPrompt(phase.verbs.item)
							? ZAP_DIRECTION_PROMPT
							: THROW_DIRECTION_PROMPT}
					</Text>
				</Box>
			);
	}
};
