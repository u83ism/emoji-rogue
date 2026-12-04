import { deriveRoomEntryWakeState } from "../../enemies/wakeMonster.ts";
import { buildEventLog } from "../../events.ts";
import type { Direction, GameState } from "../../state.ts";
import { deriveExploredState, findPlayerRoom } from "../../vision.ts";

/**
 * A wand of light, as original Rogue's do_zap() (WS_LIGHT): the room the
 * player stands in is lit for good — shown whole from now on, its monsters
 * getting their wake rolls as on entering it (enter_room()). A maze, which
 * otherwise shows only around the player, is drawn whole once — every
 * passage of it remembered from then on. In a corridor it only glows and fades. Asked a direction like every wand, it ignores it.
 */
export const deriveUseLightWandState = (
	state: GameState,
	direction: Direction | undefined,
): GameState => {
	if (direction === undefined) {
		return state;
	}
	const room = findPlayerRoom(state);
	if (room === undefined) {
		return {
			...state,
			events: buildEventLog(state.events, [
				{ type: "corridor-glowed", payload: {} },
			]),
		};
	}
	const lit = { ...room, dark: false };
	const shown = deriveExploredState({
		...state,
		rooms: state.rooms.map((entry) => (entry === room ? lit : entry)),
		events: buildEventLog(state.events, [{ type: "room-lit", payload: {} }]),
	});
	const isInRoom = (x: number, y: number): boolean =>
		x >= room.x1 - 1 &&
		x <= room.x2 + 1 &&
		y >= room.y1 - 1 &&
		y <= room.y2 + 1;
	return deriveRoomEntryWakeState(
		room.maze
			? {
					...shown,
					explored: shown.explored.map((column, x) =>
						column.map((wasExplored, y) => wasExplored || isInRoom(x, y)),
					),
				}
			: shown,
	);
};
