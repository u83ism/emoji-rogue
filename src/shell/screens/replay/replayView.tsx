import { Text } from "ink";
import type { TerminalProfile } from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import {
	type GameNotice,
	GameView,
	type InventoryView,
} from "../playing/gameView.tsx";
import {
	calculatePlaybackInterval,
	type ReplayPlayback,
} from "./replayPlayback.ts";

// The リプレイ screen: the replayed run drawn like a run in play, with a
// line under the map saying where the replay is and which keys work.

/** Watching a replay draws no inventory: only the actions were recorded. */
const CLOSED_INVENTORY: InventoryView = { phase: { kind: "closed" } };

const toReplayNotice = (
	playback: ReplayPlayback,
	wording: Wording,
): GameNotice => ({
	text: wording.systemMessages.formatReplayNotice(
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
	readonly wording: Wording;
}

export const ReplayView = ({
	playback,
	mapWidth,
	mapHeight,
	terminalProfile,
	wording,
}: ReplayViewProps) =>
	playback === undefined ? (
		<Text> </Text>
	) : (
		<GameView
			state={playback.state}
			inventory={CLOSED_INVENTORY}
			notices={[toReplayNotice(playback, wording)]}
			mapOverlay={undefined}
			mapWidth={mapWidth}
			mapHeight={mapHeight}
			terminalProfile={terminalProfile}
			wording={wording}
		/>
	);
