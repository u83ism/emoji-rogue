import { useState } from "react";
import type { Action } from "../../game/state.ts";
import {
	CLOSED_INVENTORY,
	type InventoryKeypress,
	type InventoryPack,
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
	 * pack. Returns the Action to dispatch, if the keypress completed
	 * one; the caller is responsible for dispatching it.
	 */
	readonly handleInput: (
		keypress: InventoryKeypress,
		pack: InventoryPack,
	) => Action | undefined;
}

export const useInventoryInteraction = (): InventoryInteraction => {
	const [phase, setPhase] = useState<InventoryPhase>(CLOSED_INVENTORY);
	return {
		phase,
		isOpen: phase.kind !== "closed",
		open: () => setPhase(OPENED_INVENTORY),
		handleInput: (keypress, pack) => {
			const step = toInventoryStep(phase, keypress, pack);
			setPhase(step.phase);
			return step.action;
		},
	};
};
