import { Text } from "ink";
import type { TerminalProfile } from "../../../renderer/index.ts";
import { formatReplayNotice } from "../../i18n/ja/systemMessages.ts";
import { type GameNotice, GameView, type InventoryView } from "../gameView.tsx";
import {
	calculatePlaybackInterval,
	type ReplayPlayback,
} from "./replayPlayback.ts";

// The リプレイ screen: the replayed run drawn like a run in play, with a
// line under the map saying where the replay is and which keys work.

/** Watching a replay draws no inventory: only the actions were recorded. */
const CLOSED_INVENTORY: InventoryView = {
	isOpen: false,
	selectedItem: undefined,
	pendingTargetFor: undefined,
	pendingDirectionFor: undefined,
};

const toReplayNotice = (playback: ReplayPlayback): GameNotice => ({
	text: formatReplayNotice(
		playback.step,
		playback.replay.actions.length,
		Math.round(1000 / calculatePlaybackInterval(playback)),
		playback.paused,
	),
	color: "cyan",
});

export interface ReplayViewProps {
	/** Undefined only for the instant before the replay starts. */
	readonly playback: ReplayPlayback | undefined;
	readonly mapWidth: number;
	readonly mapHeight: number;
	readonly terminalProfile: TerminalProfile;
}

export const ReplayView = ({
	playback,
	mapWidth,
	mapHeight,
	terminalProfile,
}: ReplayViewProps) =>
	playback === undefined ? (
		<Text> </Text>
	) : (
		<GameView
			state={playback.state}
			inventory={CLOSED_INVENTORY}
			notices={[toReplayNotice(playback)]}
			mapOverlay={undefined}
			mapWidth={mapWidth}
			mapHeight={mapHeight}
			terminalProfile={terminalProfile}
		/>
	);
