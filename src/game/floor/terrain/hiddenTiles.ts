import { decodePointKey, encodePointKey } from "../../../pointkey.ts";
import type { Rng } from "../../../rng.ts";
import type { HiddenTile } from "../../state.ts";
import type { Room } from "./roomShape.ts";

/* a maze is passages, dug by putpass(): its tiles roll as a corridor's do */
const isInsideRoom = (rooms: readonly Room[], x: number, y: number): boolean =>
	rooms.some(
		(room) =>
			!room.maze &&
			x >= room.x1 &&
			x <= room.x2 &&
			y >= room.y1 &&
			y <= room.y2,
	);

/**
 * The floor's secret doors and passages, as original Rogue's door() and
 * putpass(): each doorway is hidden when rnd(10) + 1 < level and rnd(5)
 * is 0, each corridor tile when rnd(10) + 1 < level and rnd(40) is 0 — so
 * never on the first floor, and more often the deeper. A tile something
 * already stands on (`occupied`) is never hidden. The caller turns every
 * returned tile to wall until it is searched out (search.ts).
 */
export const drawHiddenTiles = (
	terrain: readonly (readonly number[])[],
	rooms: readonly Room[],
	rng: Rng,
	floor: number,
	occupied: ReadonlySet<string>,
): readonly HiddenTile[] => {
	const rollIsDeepEnough = (): boolean => rng.getUniformInt(0, 9) + 1 < floor;
	const hidden: HiddenTile[] = [];
	const doorKeys = new Set<string>();
	for (const room of rooms) {
		for (const key of Object.keys(room.doors)) {
			doorKeys.add(key);
			const [x, y] = decodePointKey(key);
			if (
				rollIsDeepEnough() &&
				rng.getUniformInt(0, 4) === 0 &&
				!occupied.has(key)
			) {
				hidden.push({ x, y, kind: "door" });
			}
		}
	}
	for (let x = 0; x < terrain.length; x++) {
		const column = terrain[x] ?? [];
		for (let y = 0; y < column.length; y++) {
			const key = encodePointKey(x, y);
			const isCorridor =
				column[y] === 0 && !isInsideRoom(rooms, x, y) && !doorKeys.has(key);
			if (
				isCorridor &&
				rollIsDeepEnough() &&
				rng.getUniformInt(0, 39) === 0 &&
				!occupied.has(key)
			) {
				hidden.push({ x, y, kind: "passage" });
			}
		}
	}
	return hidden;
};
