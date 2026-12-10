import { Box, Text } from "ink";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../../game/initialState.ts";
import type { GameState } from "../../../game/state.ts";
import type { Wording } from "../../i18n/wording.ts";
import { toLogLineStyle } from "./logLines.tsx";

/**
 * The log, looked back over (screenTypes.ts's LOG_KEY): every event the run
 * still holds (GameState.events, the last EVENT_LOG_LIMIT), oldest first,
 * drawn in the map's place like the inventory overlay. Below the map only
 * the last three fit, and a pair of monsters hitting in turn pushes the
 * player's own blow off them; original Rogue answered the same with its
 * --More-- pause and ^P (2026-11-20 tracker item).
 */
export const EventLogOverlay = ({
	state,
	wording,
}: {
	readonly state: GameState;
	readonly wording: Wording;
}) => (
	/* the map's exact footprint, so the status bar and log lines never shift */
	<Box
		height={DUNGEON_HEIGHT}
		width={DUNGEON_WIDTH * 2}
		flexDirection="column"
		borderStyle="round"
	>
		<Text>{wording.systemMessages.EVENT_LOG_TITLE}</Text>
		{state.events.length === 0 ? (
			<Text>{wording.systemMessages.EVENT_LOG_EMPTY_MESSAGE}</Text>
		) : (
			state.events.map((event, eventIndex) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the log only grows at the end while this is open — no turn is played under it
				<Text key={eventIndex} {...toLogLineStyle(event)}>
					{wording.eventMessages.formatEvent(
						event,
						state.identifiedItemKinds,
						state.appearances,
					)}
				</Text>
			))
		)}
	</Box>
);
