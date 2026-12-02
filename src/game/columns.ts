/** Column-major grid builders shared by floor generation and the arena fixture. */

/** An empty room filling the whole width×height grid: wall around the edge, floor inside (rot.js's arena generator). */
export const buildArenaColumns = (width: number, height: number): number[][] =>
	Array.from({ length: width }, (_, x) =>
		Array.from({ length: height }, (_, y) =>
			x > 0 && y > 0 && x < width - 1 && y < height - 1 ? 0 : 1,
		),
	);

export const buildEmptyColumns = (width: number): number[][] => {
	const columns: number[][] = [];
	for (let x = 0; x < width; x++) {
		columns.push([]);
	}
	return columns;
};

export const buildUnexploredColumns = (
	width: number,
	height: number,
): boolean[][] => {
	const columns: boolean[][] = [];
	for (let x = 0; x < width; x++) {
		columns.push(new Array<boolean>(height).fill(false));
	}
	return columns;
};
