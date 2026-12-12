import type { Direction } from "../../game/state.ts";
import { clampIndex } from "../screens/screenTypes.ts";

// Cursor movement over a list laid out in columns — the inventory
// overlay's row lists and its verb menu (inventorySteps.ts).

/**
 * The cursor after `direction` in a `count`-row list laid out in columns of
 * `rowsPerColumn`: up and down by one row, left and right by a column when
 * that column has a row to land on. Stops at the ends, as the title menu does.
 */
export const calculateRowCursor = (
	cursor: number,
	direction: Direction | undefined,
	count: number,
	rowsPerColumn: number,
): number => {
	switch (direction) {
		case "north":
			return clampIndex(cursor - 1, count);
		case "south":
			return clampIndex(cursor + 1, count);
		case "west":
			return cursor >= rowsPerColumn ? cursor - rowsPerColumn : cursor;
		case "east":
			return cursor < rowsPerColumn && count > rowsPerColumn
				? clampIndex(cursor + rowsPerColumn, count)
				: cursor;
		case "northwest":
		case "northeast":
		case "southwest":
		case "southeast":
		case undefined:
			return cursor;
	}
};
