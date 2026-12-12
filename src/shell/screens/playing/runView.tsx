import { Text } from "ink";
import type { ReactNode } from "react";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../../game/initialState.ts";
import type { TerminalProfile } from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import type { Session } from "../../session.ts";
import type { StairsChoice } from "../../stairsChoice.ts";
import type { Screen } from "../screenTypes.ts";
import type { FloorArrivalFrame } from "./floorArrival.ts";
import { collectNotices } from "./gameNotices.ts";
import { GameView, type InventoryView } from "./gameView.tsx";

// The run on screen — the map, the status bar, the log and the notices —
// with whatever takes the map's place mid-run (the manual, 図鑑, log).
// Split out of screenView.tsx (2026-12-11, the human's choice), which
// picks the screen.

export interface RunViewProps {
	readonly screen: Screen;
	readonly session: Session | undefined;
	readonly inventory: InventoryView;
	readonly showFullWidthWarning: boolean;
	/** A held rest is stopped: an enemy in sight, or a hit (restInterruption.ts). */
	readonly restInterrupted: boolean;
	/** The staircase prompt, open after walking onto the stairs (stairsChoice.ts). */
	readonly stairsChoice: StairsChoice | undefined;
	/** The arrival on a new floor while it plays (useFloorArrival). */
	readonly arrivalFrame: FloorArrivalFrame | undefined;
	readonly terminalProfile: TerminalProfile;
	/** The chosen language's words, handed down to every screen. */
	readonly wording: Wording;
}

export const RunView = ({
	screen,
	session,
	inventory,
	showFullWidthWarning,
	restInterrupted,
	stairsChoice,
	arrivalFrame,
	terminalProfile,
	wording,
	mapOverlay,
}: RunViewProps & { readonly mapOverlay: ReactNode }) =>
	/* a run is always set up before a run screen is entered */
	session === undefined ? (
		<Text> </Text>
	) : (
		<GameView
			state={session.state}
			inventory={inventory}
			notices={collectNotices(
				screen,
				session,
				showFullWidthWarning,
				restInterrupted,
				stairsChoice,
				wording,
			)}
			mapOverlay={mapOverlay}
			arrivalFrame={arrivalFrame}
			mapWidth={DUNGEON_WIDTH}
			mapHeight={DUNGEON_HEIGHT}
			terminalProfile={terminalProfile}
			wording={wording}
		/>
	);
