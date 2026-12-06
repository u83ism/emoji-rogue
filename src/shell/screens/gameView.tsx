import { Box, Text } from "ink";
import type { ReactNode } from "react";
import { buildFrameGrid } from "../../game/emoji/frame.ts";
import { calculateScore } from "../../game/score.ts";
import type { GameState } from "../../game/state.ts";
import { GameScreen, type TerminalProfile } from "../../renderer/index.ts";
import type { FloorArrivalFrame } from "../floorArrival.ts";
import { FloorArrivalOverlay } from "../floorArrivalView.tsx";
import { formatScoreSummary } from "../i18n/ja/messages.ts";
import { InventoryOverlay } from "../inventory/inventoryOverlay.tsx";
import type { InventoryPhase } from "../inventory/inventoryPhase.ts";
import { LogLines } from "../logLines.tsx";
import { StatusBar } from "../statusBar.tsx";

// The in-run screen: status bar, map (or the inventory overlay in its
// place), log lines, score, and system notices. Moved out of main.tsx once
// the title and text screens joined it there; main.tsx keeps the input
// loop and decides which notices are showing.

/** A system notice (app/session concern — never a game event, never saved). */
export interface GameNotice {
	readonly text: string;
	readonly color: "cyan" | "yellow";
}

export interface InventoryView {
	readonly phase: InventoryPhase;
}

export interface GameViewProps {
	readonly state: GameState;
	readonly inventory: InventoryView;
	readonly notices: readonly GameNotice[];
	/** Drawn in the map's place (the manual or 図鑑 opened mid-run), if any. */
	readonly mapOverlay: ReactNode;
	/** The arrival on a new floor, drawn in the map's place while it plays (floorArrivalView.tsx). */
	readonly arrivalFrame?: FloorArrivalFrame | undefined;
	readonly mapWidth: number;
	readonly mapHeight: number;
	readonly terminalProfile: TerminalProfile;
}

export const GameView = ({
	state,
	inventory,
	notices,
	mapOverlay,
	arrivalFrame,
	mapWidth,
	mapHeight,
	terminalProfile,
}: GameViewProps) => {
	return (
		<Box flexDirection="column">
			{/* Status above the map, ログ類 below — the 不思議のダンジョン layout
			 * ratified in milestone 68. The inventory panel replaces the map
			 * while open (milestone 70), pinned to the map's height so the
			 * status bar and log lines never shift. */}
			<StatusBar state={state} />
			{inventory.phase.kind !== "closed" ? (
				/* Pinned to the map's exact footprint (width AND height): a
				 * full-terminal-width border row is exactly as wide as the
				 * viewport, and one mis-measured column there wraps the line
				 * and scrolls the status bar off the top. */
				<Box height={mapHeight} width={mapWidth * 2} flexDirection="column">
					<InventoryOverlay state={state} phase={inventory.phase} />
				</Box>
			) : mapOverlay !== undefined ? (
				mapOverlay
			) : arrivalFrame !== undefined ? (
				<FloorArrivalOverlay
					frame={arrivalFrame}
					state={state}
					mapWidth={mapWidth}
					mapHeight={mapHeight}
					terminalProfile={terminalProfile}
				/>
			) : (
				<GameScreen
					grid={buildFrameGrid(state)}
					terminalProfile={terminalProfile}
				/>
			)}
			<LogLines state={state} />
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
