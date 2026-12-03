import { calculateItemWorth } from "./items/itemWorth.js";
import type { GameState, HeldItem } from "./state.js";

// Original Rogue's score is the purse alone (rip.c): a death costs a tenth
// of it (death()'s "death tax"), a quit keeps it as is (common.c's quit()),
// and a win sells off the whole pack on top (total_winner(), itemWorth.ts).

/** What the Amulet of Yendor sells for at the end of a won run. */
export const AMULET_WORTH = 1000;

/** One line of total_winner()'s sale list: a held item and what it sold for. */
export interface ItemSale {
	readonly item: HeldItem;
	readonly worth: number;
}

/**
 * What each held item sells for at a win, in pack order (total_winner()).
 * The worth is judged on what the player knew — an unidentified kind sells
 * for half — before the sale reveals everything.
 */
export const listItemSales = (state: GameState): readonly ItemSale[] =>
	state.inventory.map((item) => ({
		item,
		worth: calculateItemWorth(
			item,
			state.identifiedItemKinds,
			state.appearances,
		),
	}));

/**
 * The run's final score, original Rogue's way: the gold collected, less a
 * tenth (rounded down) on a death, plus the whole pack's worth (and the
 * amulet's) on a win. Pure — derived entirely from fields GameState already
 * carries.
 */
export const calculateScore = (state: GameState): number => {
	switch (state.status) {
		case "dead":
			return state.goldCollected - Math.floor(state.goldCollected / 10);
		case "won":
			return (
				state.goldCollected +
				(state.hasAmulet ? AMULET_WORTH : 0) +
				listItemSales(state).reduce((total, sale) => total + sale.worth, 0)
			);
		case "playing":
		case "exited":
		case "suspended":
			return state.goldCollected;
	}
};
