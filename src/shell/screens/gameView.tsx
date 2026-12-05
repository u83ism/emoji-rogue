import { Box, Text } from "ink";
import type { ReactNode } from "react";
import { buildFrameGrid } from "../../game/emoji/frame.ts";
import type { GameEvent } from "../../game/events.ts";
import { calculateScore } from "../../game/score.ts";
import type { GameState, HeldItem } from "../../game/state.ts";
import { GameScreen, type TerminalProfile } from "../../renderer/index.ts";
import { formatEvent } from "../i18n/ja/eventMessages.ts";
import { formatScoreSummary } from "../i18n/ja/messages.ts";
import { InventoryOverlay } from "../inventoryOverlay.tsx";
import { StatusBar } from "../statusBar.tsx";

// The in-run screen: status bar, map (or the inventory overlay in its
// place), log lines, score, and system notices. Moved out of main.tsx once
// the title and text screens joined it there; main.tsx keeps the input
// loop and decides which notices are showing.

const LOG_LINE_COUNT = 3;

/** Death and victory get their own color to stand out from ordinary log lines. */
const toLogLineStyle = (
	event: GameEvent,
): { readonly color?: string; readonly bold?: boolean } => {
	if (event.type === "player-died") {
		return { color: "red", bold: true };
	}
	if (event.type === "game-won") {
		return { color: "green", bold: true };
	}
	return {};
};

/** A system notice (app/session concern — never a game event, never saved). */
export interface GameNotice {
	readonly text: string;
	readonly color: "cyan" | "yellow";
}

export interface InventoryView {
	readonly isOpen: boolean;
	readonly selectedItem: HeldItem | undefined;
	readonly pendingTargetFor: HeldItem | undefined;
	readonly pendingDirectionFor: HeldItem | undefined;
}

export interface GameViewProps {
	readonly state: GameState;
	readonly inventory: InventoryView;
	readonly notices: readonly GameNotice[];
	/** Drawn in the map's place (the manual or 図鑑 opened mid-run), if any. */
	readonly mapOverlay: ReactNode;
	readonly mapWidth: number;
	readonly mapHeight: number;
	readonly terminalProfile: TerminalProfile;
}

export const GameView = ({
	state,
	inventory,
	notices,
	mapOverlay,
	mapWidth,
	mapHeight,
	terminalProfile,
}: GameViewProps) => {
	/* keyed by position in the full log so React keys stay stable per event */
	const logLines = state.events
		.map((event, eventIndex) => ({ eventIndex, event }))
		.slice(-LOG_LINE_COUNT);
	return (
		<Box flexDirection="column">
			{/* Status above the map, ログ類 below — the 不思議のダンジョン layout
			 * ratified in milestone 68. The inventory panel replaces the map
			 * while open (milestone 70), pinned to the map's height so the
			 * status bar and log lines never shift. */}
			<StatusBar state={state} />
			{inventory.isOpen ? (
				/* Pinned to the map's exact footprint (width AND height): a
				 * full-terminal-width border row is exactly as wide as the
				 * viewport, and one mis-measured column there wraps the line
				 * and scrolls the status bar off the top. */
				<Box height={mapHeight} width={mapWidth * 2} flexDirection="column">
					<InventoryOverlay
						state={state}
						selectedItem={inventory.selectedItem}
						pendingTargetFor={inventory.pendingTargetFor}
						pendingDirectionFor={inventory.pendingDirectionFor}
					/>
				</Box>
			) : mapOverlay !== undefined ? (
				mapOverlay
			) : (
				<GameScreen
					grid={buildFrameGrid(state)}
					terminalProfile={terminalProfile}
				/>
			)}
			{logLines.map(({ eventIndex, event }) => (
				<Text key={eventIndex} {...toLogLineStyle(event)}>
					{formatEvent(event, state.identifiedItemKinds, state.appearances)}
				</Text>
			))}
			{(state.status === "dead" || state.status === "won") && (
				<Text bold color="yellow">
					{formatScoreSummary(
						calculateScore(state),
						state.floor,
						state.playerLevel,
						state.goldCollected,
						state.hasAmulet,
					)}
				</Text>
			)}
			{/* kept visually apart from the log by a blank line */}
			{notices.length > 0 && (
				<Box marginTop={1} flexDirection="column">
					{notices.map((notice) => (
						<Text key={notice.text} color={notice.color}>
							{notice.text}
						</Text>
					))}
				</Box>
			)}
		</Box>
	);
};
