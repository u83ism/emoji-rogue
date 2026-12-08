import { Text, useStdout } from "ink";
import { useEffect, useState } from "react";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../game/initialState.ts";
import type { Wording } from "../i18n/wording.ts";

// The whole level is on screen at once, as in original Rogue (no
// scrolling), so the terminal must hold it: an emoji tile is two columns,
// and below the map sit the log, a blank line and the notices. A smaller
// terminal wraps every map row and the screen falls apart — so the game is
// replaced by a note on how to make room until the terminal is big enough.

/** The map's width in terminal columns. */
export const REQUIRED_COLUMNS = DUNGEON_WIDTH * 2;
/** Status bar, map, 3 log lines, the score, a blank line and 2 notices. */
export const REQUIRED_ROWS = 1 + DUNGEON_HEIGHT + 3 + 1 + 1 + 2;

export interface TerminalSize {
	readonly columns: number;
	readonly rows: number;
}

/** Whether the screen fits; an unknown size (not a TTY) is let through. */
export const isTerminalLargeEnough = (
	size: TerminalSize | undefined,
): boolean =>
	size === undefined ||
	(size.columns >= REQUIRED_COLUMNS && size.rows >= REQUIRED_ROWS);

const readTerminalSize = (
	stdout: NodeJS.WriteStream,
): TerminalSize | undefined =>
	stdout.columns === undefined || stdout.rows === undefined
		? undefined
		: { columns: stdout.columns, rows: stdout.rows };

/** The terminal's size, kept current as the window is resized. */
export const useTerminalSize = (): TerminalSize | undefined => {
	const { stdout } = useStdout();
	const [size, setSize] = useState(() => readTerminalSize(stdout));
	useEffect(() => {
		const update = (): void => setSize(readTerminalSize(stdout));
		stdout.on("resize", update);
		return () => {
			stdout.off("resize", update);
		};
	}, [stdout]);
	return size;
};

export const TerminalTooSmall = ({
	size,
	wording,
}: {
	readonly size: TerminalSize;
	readonly wording: Wording;
}) => (
	<Text>
		{wording.titleText.formatTerminalTooSmall(size, {
			columns: REQUIRED_COLUMNS,
			rows: REQUIRED_ROWS,
		})}
	</Text>
);
