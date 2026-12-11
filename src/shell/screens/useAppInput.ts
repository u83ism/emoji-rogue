import { useInput } from "ink";
import { isFullWidthInput, toCommand, toDirection } from "../../game/keymap.ts";
import type { InventoryInteraction } from "../inventory/inventoryInteraction.ts";
import type { Session } from "../session.ts";
import type { GameSessionHold } from "../useGameSession.ts";
import type { RevealProgress } from "./gameEnd/useReveal.ts";
import type { FloorArrival } from "./playing/floorArrivalView.tsx";
import { toScreenStep } from "./screen.ts";
import type { Screen, ScreenContext, ScreenEffect } from "./screenTypes.ts";

// Where each key goes: to an animation it cuts short, the staircase prompt,
// the inventory, a screen step, or the game as an action. Split out of
// app.tsx (2026-12-12, the human's choice in a structure audit): the routing
// grew by one branch per feature, while app.tsx only wires and draws.

export interface AppInputHold {
	/** Whether the terminal is large enough to show the map. */
	readonly fits: boolean;
	readonly reveal: RevealProgress;
	readonly arrival: FloorArrival;
	readonly screen: Screen;
	readonly session: Session | undefined;
	readonly stairsChoice: GameSessionHold["stairsChoice"];
	readonly handleStairsChoiceKey: GameSessionHold["handleStairsChoiceKey"];
	readonly inventory: InventoryInteraction;
	readonly performPlayerAction: GameSessionHold["performPlayerAction"];
	/** What the screen steps need to know (screen.ts). */
	readonly screenContext: ScreenContext;
	readonly setScreen: (screen: Screen) => void;
	readonly performScreenEffect: (effect: ScreenEffect) => void;
	readonly setShowFullWidthWarning: (shown: boolean) => void;
}

/** Reads the keys and hands each one to whatever on screen takes it. */
export const useAppInput = (hold: AppInputHold): void => {
	useInput((input, key) => {
		/* keys pressed blind, on the "make room" note, are not played */
		if (!hold.fits) {
			return;
		}
		/* a key pressed while a page's words come in shows them all, not turns the page */
		if (hold.reveal.progress < 1) {
			hold.reveal.skip();
			return;
		}
		const state = hold.session?.state;
		const isPlaying = hold.screen.kind === "playing" && state !== undefined;
		/* a key pressed while the map is hidden ends the arrival, not played blind */
		if (isPlaying && hold.arrival.frame !== undefined) {
			hold.arrival.skip();
			return;
		}
		/* nothing else is taken until the staircase prompt is answered */
		if (isPlaying && hold.stairsChoice !== undefined) {
			hold.handleStairsChoiceKey({
				direction: toDirection(input, key),
				isReturn: key.return,
				isEscape: key.escape,
			});
			return;
		}
		if (isPlaying && hold.inventory.isOpen) {
			const action = hold.inventory.handleInput(
				{
					input,
					isReturn: key.return,
					isEscape: key.escape,
					isErase: key.backspace || key.delete,
					direction: toDirection(input, key),
				},
				state,
			);
			if (action !== undefined) {
				hold.performPlayerAction(action);
			}
			return;
		}
		if (isPlaying && input === "i") {
			hold.inventory.open();
			return;
		}
		if (isPlaying && input === "t") {
			hold.inventory.openThrowShortcut(state);
			return;
		}
		const step = toScreenStep(hold.screen, input, key, hold.screenContext);
		if (step !== undefined) {
			hold.setShowFullWidthWarning(false);
			hold.setScreen(step.screen);
			if (step.effect !== undefined) {
				hold.performScreenEffect(step.effect);
			}
			return;
		}
		const action = toCommand(input, key);
		if (action === undefined) {
			hold.setShowFullWidthWarning(isFullWidthInput(input));
			return;
		}
		hold.setShowFullWidthWarning(false);
		hold.performPlayerAction(action);
	});
};
