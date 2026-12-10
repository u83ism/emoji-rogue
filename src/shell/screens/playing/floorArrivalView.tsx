import { Box, Text } from "ink";
import { useEffect, useState } from "react";
import { buildFrameGrid } from "../../../game/emoji/frame.ts";
import type { GameState } from "../../../game/state.ts";
import { GameScreen, type TerminalProfile } from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import {
	FLOOR_ARRIVAL_MS,
	type FloorArrivalFrame,
	pickFloorDecoration,
	toFloorArrivalFrame,
} from "./floorArrival.ts";
import {
	buildIncomingGrid,
	FADE_FROM_COLOR,
	mixColor,
} from "./floorArrivalMap.ts";

// The arrival on a floor drawn in the map's place (floorArrival.ts), and its
// clock. The clock lives in the shell, like the log's scroll: which floor is
// on screen is compared with the last one, and nothing enters GameState.

const NAME_COLOR = "#f0e6d2";
/** The title menu's frame color. */
const FRAME_COLOR = "#78644a";
/** Emoji can't fade: the decoration comes in once the name is half lit, and goes as it dims. */
const DECORATION_SHOWN_FROM = 0.5;
/** The clock's tick while the arrival plays. */
const TICK_MS = 30;

const FloorName = ({
	name,
	decoration,
	opacity,
}: {
	readonly name: string;
	readonly decoration: string;
	readonly opacity: number;
}) => {
	/* hidden, the decoration keeps its two columns so the name doesn't move when it comes in */
	const side = opacity >= DECORATION_SHOWN_FROM ? decoration : "  ";
	return (
		<Box
			borderStyle="double"
			borderColor={mixColor(FADE_FROM_COLOR, FRAME_COLOR, opacity)}
			paddingX={4}
			paddingY={1}
		>
			<Text bold color={mixColor(FADE_FROM_COLOR, NAME_COLOR, opacity)}>
				{`${side}   ${name}   ${side}`}
			</Text>
		</Box>
	);
};

export const FloorArrivalOverlay = ({
	frame,
	state,
	mapWidth,
	mapHeight,
	terminalProfile,
	wording,
}: {
	readonly frame: FloorArrivalFrame;
	readonly state: GameState;
	readonly wording: Wording;
	readonly mapWidth: number;
	readonly mapHeight: number;
	readonly terminalProfile: TerminalProfile;
}) => {
	if (frame.kind === "map") {
		return (
			<GameScreen
				grid={buildIncomingGrid(buildFrameGrid(state), frame.progress)}
				terminalProfile={terminalProfile}
			/>
		);
	}
	return (
		<Box
			height={mapHeight}
			width={mapWidth * 2}
			flexDirection="column"
			justifyContent="center"
			alignItems="center"
		>
			<FloorName
				name={wording.messages.formatFloorArrivalName(state.floor)}
				decoration={pickFloorDecoration(state.seed, state.floor)}
				opacity={frame.opacity}
			/>
		</Box>
	);
};

/** The run and floor on screen: a new one starts the arrival over. */
const toArrivalKey = (state: GameState | undefined): string | undefined =>
	state === undefined ? undefined : `${state.seed}:${state.floor}`;

interface ArrivalClock {
	readonly key: string | undefined;
	readonly startedAt: number;
}

export interface FloorArrival {
	/** The arrival's current moment, or undefined while none plays. */
	readonly frame: FloorArrivalFrame | undefined;
	/** Ends the arrival at once (a key pressed during it). */
	readonly skip: () => void;
}

/**
 * Plays the arrival whenever the run on screen comes to another floor —
 * down or up the stairs, through a trapdoor — and when a run comes on
 * screen (はじめから, つづきから). With no run on screen nothing plays.
 */
export const useFloorArrival = (state: GameState | undefined): FloorArrival => {
	const key = toArrivalKey(state);
	const [clock, setClock] = useState<ArrivalClock>(() => ({
		key,
		startedAt: Date.now(),
	}));
	const [now, setNow] = useState(() => Date.now());
	const current: ArrivalClock =
		clock.key === key ? clock : { key, startedAt: Date.now() };
	if (current !== clock) {
		setClock(current);
	}
	const isOver =
		key === undefined || now - current.startedAt >= FLOOR_ARRIVAL_MS;
	useEffect(() => {
		if (isOver) {
			return;
		}
		const timer = setInterval(() => setNow(Date.now()), TICK_MS);
		return () => clearInterval(timer);
	}, [isOver]);
	return {
		frame:
			key === undefined
				? undefined
				: toFloorArrivalFrame(now - current.startedAt),
		skip: () => setClock({ key, startedAt: Number.NEGATIVE_INFINITY }),
	};
};
