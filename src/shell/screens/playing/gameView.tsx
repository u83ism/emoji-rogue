import { Box, Text } from "ink";
import type { ReactNode } from "react";
import { buildFrameGrid } from "../../../game/emoji/frame.ts";
import { calculateScore } from "../../../game/score.ts";
import type { GameState } from "../../../game/state.ts";
import { GameScreen, type TerminalProfile } from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import {
	formatDirectionPrompt,
	InventoryOverlay,
} from "../../inventory/inventoryOverlay.tsx";
import type { InventoryPhase } from "../../inventory/inventoryPhase.ts";
import type { FloorArrivalFrame } from "./floorArrival.ts";
import { FloorArrivalOverlay } from "./floorArrivalView.tsx";
import { LogLines } from "./logLines.tsx";
import { StatusBar } from "./statusBar.tsx";

// The in-run screen: status bar, map (or the inventory overlay in its
// place), log lines, score, and system notices. Moved out of main.tsx once
// the title and text screens joined it there; main.tsx keeps the input
// loop and decides which notices are showing.

/** A system notice (app/session concern — never a game event, never saved). */
export interface GameNotice {
	readonly text: string;
	readonly color: "cyan" | "yellow";
	/** Options after the text, the one under the cursor drawn inverse, then a key hint (the staircase prompt). */
	readonly choices?: {
		readonly labels: readonly string[];
		readonly cursor: number;
		readonly hint: string;
	};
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
	readonly wording: Wording;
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
	wording,
}: GameViewProps) => {
	const { phase } = inventory;
	// Asking a direction keeps the map in view, the prompt above the other notices.
	const isPanelOpen = phase.kind !== "closed" && phase.kind !== "direction";
	const shownNotices: readonly GameNotice[] =
		phase.kind === "direction"
			? [
					{
						text: formatDirectionPrompt(phase, state, wording),
						color: "cyan",
					},
					...notices,
				]
			: notices;
	return (
		<Box flexDirection="column">
			{/* Status above the map, ログ類 below — the 不思議のダンジョン layout
			 * ratified in milestone 68. The inventory panel replaces the map
			 * while open (milestone 70), pinned to the map's height so the
			 * status bar and log lines never shift — except while a throw or a
			 * zap asks its direction, when the map comes back (2026-12-12). */}
			<StatusBar state={state} wording={wording} />
			{isPanelOpen ? (
				/* Pinned to the map's exact footprint (width AND height): a
				 * full-terminal-width border row is exactly as wide as the
				 * viewport, and one mis-measured column there wraps the line
				 * and scrolls the status bar off the top. */
				<Box height={mapHeight} width={mapWidth * 2} flexDirection="column">
					<InventoryOverlay state={state} phase={phase} wording={wording} />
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
					wording={wording}
				/>
			) : (
				<GameScreen
					grid={buildFrameGrid(state)}
					terminalProfile={terminalProfile}
				/>
			)}
			<LogLines state={state} wording={wording} />
			{(state.status === "dead" || state.status === "won") && (
				<Text bold color="yellow">
					{wording.messages.formatScoreSummary(
						calculateScore(state),
						state.floor,
						state.playerLevel,
						state.goldCollected,
						state.hasAmulet,
					)}
				</Text>
			)}
			{/* kept visually apart from the log by a blank line */}
			{shownNotices.length > 0 && (
				<Box marginTop={1} flexDirection="column">
					{shownNotices.map((notice) => (
						<Text key={notice.text} color={notice.color}>
							{notice.text}
							{notice.choices?.labels.map((label, index) => (
								<Text key={label}>
									{" "}
									<Text inverse={index === notice.choices?.cursor}>
										{` ${label} `}
									</Text>
								</Text>
							))}
							{notice.choices === undefined ? "" : `  ${notice.choices.hint}`}
						</Text>
					))}
				</Box>
			)}
		</Box>
	);
};
