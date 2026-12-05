import { useState } from "react";
import type { Action, HeldItem } from "../../game/state.ts";
import {
	CLOSED_INVENTORY,
	type InventoryKeypress,
	type InventoryPhase,
	OPENED_INVENTORY,
} from "./inventoryPhase.ts";
import { toInventoryStep } from "./inventorySteps.ts";

/**
 * The inventory overlay's state, held for the app (app.tsx): which cursor
 * menu is on screen (inventoryPhase.ts). The keypress logic itself is the
 * pure toInventoryStep; this only keeps its result between renders.
 * Display state — never part of GameState, never saved.
 */
export interface InventoryInteraction {
	readonly phase: InventoryPhase;
	readonly isOpen: boolean;
	readonly open: () => void;
	/**
	 * Handles one keypress while the overlay is open, against the current
	 * inventory. Returns the Action to dispatch, if the keypress completed
	 * one; the caller is responsible for dispatching it.
	 */
	readonly handleInput: (
		keypress: InventoryKeypress,
		inventory: readonly HeldItem[],
	) => Action | undefined;
}

export const useInventoryInteraction = (): InventoryInteraction => {
	const [phase, setPhase] = useState<InventoryPhase>(CLOSED_INVENTORY);
	return {
		phase,
		isOpen: phase.kind !== "closed",
		open: () => setPhase(OPENED_INVENTORY),
		handleInput: (keypress, inventory) => {
			const step = toInventoryStep(phase, keypress, inventory);
			setPhase(step.phase);
			return step.action;
		},
	};
};
