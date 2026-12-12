import { Text } from "ink";
import { useHpTrailCells } from "./hpTrail.ts";

// The status bar's HP: the number beside a bar of how much is left, both
// colored by how much is left — so danger shows before the last few points
// (2026-12-06, 本人). The bar is colored spaces, not block characters such
// as █, whose width differs between terminals (unverified, avoided).
// Right after a hit, the cells just lost stay red for a moment (hpTrail.ts).

/** Cells in the bar — each one tenth of max HP. */
export const HP_GAUGE_CELLS = 10;

/** At or below this many HP the number turns red whatever the max (the old low-HP warning). */
const LOW_HP_THRESHOLD = 3;

/** Filled cells for `hp` out of `maxHp`, rounded up: the bar never empties while any HP is left. */
export const calculateHpGaugeFill = (
	hp: number,
	maxHp: number,
	cells: number,
): number =>
	hp <= 0 || maxHp <= 0 ? 0 : Math.min(cells, Math.ceil((hp * cells) / maxHp));

/** Green above half, yellow down to a quarter, red below that or at LOW_HP_THRESHOLD and under. */
export const toHpColor = (hp: number, maxHp: number): string => {
	if (hp <= LOW_HP_THRESHOLD || hp * 4 <= maxHp) {
		return "red";
	}
	return hp * 2 <= maxHp ? "yellow" : "green";
};

export const HpGauge = ({
	hp,
	maxHp,
}: {
	readonly hp: number;
	readonly maxHp: number;
}) => {
	const color = toHpColor(hp, maxHp);
	const filled = calculateHpGaugeFill(hp, maxHp, HP_GAUGE_CELLS);
	const trail = Math.min(
		HP_GAUGE_CELLS - filled,
		useHpTrailCells(hp, (fromHp) =>
			calculateHpGaugeFill(fromHp, maxHp, HP_GAUGE_CELLS),
		),
	);
	return (
		<Text>
			<Text color={color}>
				💓 {hp}/{maxHp}{" "}
			</Text>
			<Text backgroundColor={color}>{" ".repeat(filled)}</Text>
			<Text backgroundColor="red">{" ".repeat(trail)}</Text>
			<Text backgroundColor="gray">
				{" ".repeat(HP_GAUGE_CELLS - filled - trail)}
			</Text>
		</Text>
	);
};
