import { Box, Text } from "ink";
import {
	filterScrollTargets,
	hasDirectionPrompt,
	toInventoryLetter,
} from "../game/inventoryKeymap.ts";
import type { GameState, HeldItem } from "../game/state.ts";
import {
	INVENTORY_EMPTY_MESSAGE,
	ITEM_TARGET_PROMPT,
	THROW_DIRECTION_PROMPT,
	ZAP_DIRECTION_PROMPT,
} from "./i18n/ja/systemMessages.ts";
import {
	formatHeldItemLabel,
	formatInventoryTitle,
	formatItemVerbPrompt,
} from "./inventoryLabels.ts";

/** One lettered row — shared by the main list and the target-selection list. */
const HeldItemRow = ({
	index,
	item,
	identifiedItemKinds,
	appearances,
	knownItemIds,
}: {
	readonly index: number;
	readonly item: HeldItem;
	readonly identifiedItemKinds: GameState["identifiedItemKinds"];
	readonly appearances: GameState["appearances"];
	readonly knownItemIds: GameState["knownItemIds"];
}) => (
	<Text>
		{toInventoryLetter(index)}){" "}
		{formatHeldItemLabel(item, identifiedItemKinds, appearances, knownItemIds)}
	</Text>
);

/** Rows per column in a row list — two columns of this hold all INVENTORY_CAPACITY (26) rows inside the map-height box main.tsx pins the overlay to. */
const ROWS_PER_COLUMN = 13;

/**
 * A lettered row list, column-major: rows past ROWS_PER_COLUMN flow into a
 * second column so a full pack never outgrows the overlay's fixed height.
 * Letters follow the position in `items`, matching toSelectedHeldItem.
 */
const HeldItemRowList = ({
	items,
	identifiedItemKinds,
	appearances,
	knownItemIds,
}: {
	readonly items: readonly HeldItem[];
	readonly identifiedItemKinds: GameState["identifiedItemKinds"];
	readonly appearances: GameState["appearances"];
	readonly knownItemIds: GameState["knownItemIds"];
}) => (
	<Box flexDirection="row">
		{[0, ROWS_PER_COLUMN].map((columnStart) => (
			<Box key={columnStart} flexDirection="column" width="50%">
				{items
					.slice(columnStart, columnStart + ROWS_PER_COLUMN)
					.map((item, rowIndex) => (
						<HeldItemRow
							key={item.itemId}
							index={columnStart + rowIndex}
							item={item}
							identifiedItemKinds={identifiedItemKinds}
							appearances={appearances}
							knownItemIds={knownItemIds}
						/>
					))}
			</Box>
		))}
	</Box>
);

/**
 * The held-items panel opened with `i`. Shown INSTEAD of the map (milestone
 * 70, 不思議のダンジョン style). Whether it is open, which row was picked
 * (`selectedItem`), and — only for a targeted scroll (the identify
 * scroll) — which item is awaiting a target (`pendingTargetFor`) all live
 * in the shell (main.tsx), never in GameState. Three phases: row list →
 * verb prompt (u/d) → target row list (filterScrollTargets).
 */
export const InventoryOverlay = ({
	state,
	selectedItem,
	pendingTargetFor,
	pendingDirectionFor,
}: {
	readonly state: GameState;
	readonly selectedItem: HeldItem | undefined;
	readonly pendingTargetFor: HeldItem | undefined;
	readonly pendingDirectionFor?: HeldItem | undefined;
}) => {
	if (pendingDirectionFor !== undefined) {
		return (
			<Box flexDirection="column" borderStyle="round">
				<Text>
					{formatHeldItemLabel(
						pendingDirectionFor,
						state.identifiedItemKinds,
						state.appearances,
						state.knownItemIds,
					)}
				</Text>
				<Text>
					{hasDirectionPrompt(pendingDirectionFor)
						? ZAP_DIRECTION_PROMPT
						: THROW_DIRECTION_PROMPT}
				</Text>
			</Box>
		);
	}
	if (pendingTargetFor !== undefined) {
		const candidates =
			filterScrollTargets(pendingTargetFor.kind, state.inventory) ?? [];
		return (
			<Box flexDirection="column" borderStyle="round">
				<Text>{ITEM_TARGET_PROMPT}</Text>
				<HeldItemRowList
					items={candidates}
					identifiedItemKinds={state.identifiedItemKinds}
					appearances={state.appearances}
					knownItemIds={state.knownItemIds}
				/>
			</Box>
		);
	}

	return (
		<Box flexDirection="column" borderStyle="round">
			<Text>{formatInventoryTitle(state.inventory.length)}</Text>
			{selectedItem !== undefined ? (
				<>
					<Text>
						{formatHeldItemLabel(
							selectedItem,
							state.identifiedItemKinds,
							state.appearances,
							state.knownItemIds,
						)}
					</Text>
					<Text>{formatItemVerbPrompt(selectedItem)}</Text>
				</>
			) : state.inventory.length === 0 ? (
				<Text>{INVENTORY_EMPTY_MESSAGE}</Text>
			) : (
				<HeldItemRowList
					items={state.inventory}
					identifiedItemKinds={state.identifiedItemKinds}
					appearances={state.appearances}
					knownItemIds={state.knownItemIds}
				/>
			)}
		</Box>
	);
};
