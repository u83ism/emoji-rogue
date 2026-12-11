import { Box, Text } from "ink";
import {
	filterScrollTargets,
	hasDirectionPrompt,
	listItemVerbs,
} from "../../game/inventoryKeymap.ts";
import { filterThrowableItems } from "../../game/items/throwShortcut.ts";
import type { GameState } from "../../game/state.ts";
import type { Wording } from "../i18n/wording.ts";
import {
	CursorRow,
	formatItemLabel,
	HeldItemRowList,
} from "./heldItemRows.tsx";
import type { DirectionPhase, InventoryPhase } from "./inventoryPhase.ts";

/**
 * The held-items panel opened with `i`. Shown INSTEAD of the map (milestone
 * 70, 不思議のダンジョン style). Every choice is a cursor menu (2026-12-06,
 * replacing the a-z letters): the pack → what to do with the chosen item →
 * for the identify scroll, which potion; naming a kind asks for the
 * nickname. A throw or a wand then asks a direction with the map back on
 * screen (formatDirectionPrompt). Which phase is
 * showing lives in the shell (inventoryPhase.ts), never in GameState.
 */
export const InventoryOverlay = ({
	state,
	phase,
	wording,
}: {
	readonly state: GameState;
	readonly phase: InventoryPhase;
	readonly wording: Wording;
}) => {
	const { systemMessages } = wording;
	switch (phase.kind) {
		case "closed":
			return null;
		case "list":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>
						{wording.inventoryText.formatInventoryTitle(state.inventory.length)}
					</Text>
					{state.inventory.length === 0 ? (
						<Text>{systemMessages.INVENTORY_EMPTY_MESSAGE}</Text>
					) : (
						<HeldItemRowList
							items={state.inventory}
							cursor={phase.cursor}
							state={state}
							wording={wording}
						/>
					)}
				</Box>
			);
		case "verbs":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>{formatItemLabel(phase.item, state, wording)}</Text>
					{listItemVerbs(
						phase.item,
						state.identifiedItemKinds,
						state.throwShortcutItemId,
					).map((verb, index) => (
						<CursorRow
							key={verb}
							text={wording.inventoryText.formatItemVerbLabel(verb, phase.item)}
							isSelected={index === phase.cursor}
						/>
					))}
					<Text dimColor>{systemMessages.ITEM_VERB_HINT}</Text>
				</Box>
			);
		case "targets":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>{systemMessages.ITEM_TARGET_PROMPT}</Text>
					<HeldItemRowList
						items={
							filterScrollTargets(phase.verbs.item.kind, state.inventory) ?? []
						}
						cursor={phase.cursor}
						state={state}
						wording={wording}
					/>
				</Box>
			);
		case "naming":
			return (
				<Box flexDirection="column" borderStyle="round">
					<Text>{formatItemLabel(phase.verbs.item, state, wording)}</Text>
					<Text>{systemMessages.NAME_ITEM_PROMPT}</Text>
					<Text>
						{"» "}
						{phase.text}
						<Text inverse> </Text>
					</Text>
				</Box>
			);
		case "throwables": {
			const candidates = filterThrowableItems(state.inventory);
			return (
				<Box flexDirection="column" borderStyle="round">
					{candidates.length === 0 ? (
						<Text>{systemMessages.NOTHING_TO_THROW_MESSAGE}</Text>
					) : (
						<>
							<Text>{systemMessages.THROW_PICK_PROMPT}</Text>
							<HeldItemRowList
								items={candidates}
								cursor={phase.cursor}
								state={state}
								wording={wording}
							/>
						</>
					)}
				</Box>
			);
		}
		case "direction":
			// The map stays on screen while a direction is asked (2026-12-12):
			// gameView.tsx shows formatDirectionPrompt as a notice instead.
			return null;
	}
};

/**
 * The one-line prompt while a throw or a zap waits for its direction: the
 * item, then which way. Drawn under the map rather than over it, so the
 * monsters stay in sight (game.md, 投げる操作で敵の位置が見えない).
 */
export const formatDirectionPrompt = (
	phase: DirectionPhase,
	state: GameState,
	wording: Wording,
): string => {
	const { item } = phase;
	const prompt = hasDirectionPrompt(item)
		? wording.systemMessages.ZAP_DIRECTION_PROMPT
		: wording.systemMessages.THROW_DIRECTION_PROMPT;
	return `${formatItemLabel(item, state, wording)} ${prompt}`;
};
