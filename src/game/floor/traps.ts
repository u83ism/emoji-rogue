import type { Rng } from "../../rng.js";
import { MAX_TRAPS_PER_FLOOR } from "../balance.js";
import { TRAP_KIND_VALUES } from "../events.js";
import type { Position, Trap } from "../state.js";

/**
 * Every trap on a fresh floor, by consuming `rng`, as original Rogue's
 * new_level(): on floor N there is an
 * N-in-10 chance of any traps at all (`rnd(10) < level`), and then
 * `rnd(level / 4) + 1` of them, at most MAX_TRAPS_PER_FLOOR, each of the
 * eight kinds as likely as any other. Every trap starts hidden.
 *
 * Each trap's tile comes from `drawTile` — original Rogue's find_floor(NULL,
 * …), a free tile inside a random room (spawnPool.ts's drawRoomFloorTile). A
 * trap whose draw finds no tile is skipped.
 */
export const drawFloorTraps = (
	rng: Rng,
	floor: number,
	drawTile: () => Position | undefined,
): readonly Trap[] => {
	if (rng.getUniformInt(0, 9) >= floor) {
		return [];
	}
	const quarter = Math.floor(floor / 4);
	const count = Math.min(
		MAX_TRAPS_PER_FLOOR,
		(quarter > 0 ? rng.getUniformInt(0, quarter - 1) : 0) + 1,
	);
	const traps: Trap[] = [];
	for (let i = 0; i < count; i++) {
		const kind =
			TRAP_KIND_VALUES[rng.getUniformInt(0, TRAP_KIND_VALUES.length - 1)];
		const tile = drawTile();
		if (kind === undefined || tile === undefined) {
			continue;
		}
		traps.push({ ...tile, kind, seen: false });
	}
	return traps;
};
