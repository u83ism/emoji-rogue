import { useApp } from "ink";
import type { LanguageHold } from "../i18n/useLanguage.ts";
import type { Platform } from "../platform/platform.ts";
import { createNewSession, type Session } from "../session.ts";
import type { GameSessionHold } from "../useGameSession.ts";
import { type Screen, type ScreenEffect, TITLE_SCREEN } from "./screenTypes.ts";

// Carries out what a screen step asks for beyond moving to another screen
// (screenTypes.ts's ScreenEffect): starting, resuming or quitting a run,
// leaving the app, choosing the language. Split out of app.tsx (2026-12-11,
// the human's choice), which reads the keys.

export interface ScreenEffectsHold {
	readonly platform: Pick<
		Platform,
		"leaveTo" | "savePlayerName" | "deleteSave"
	>;
	readonly savedRun: Session | undefined;
	readonly setSavedRun: (run: Session | undefined) => void;
	readonly setScreen: (screen: Screen) => void;
	readonly setLastPlayerName: (name: string) => void;
	readonly setSession: GameSessionHold["setSession"];
	readonly performPlayerAction: GameSessionHold["performPlayerAction"];
	readonly saveLanguage: LanguageHold["saveLanguage"];
}

export interface ScreenEffects {
	/** Ends the app (the CLI), or goes back to the title (the browser). */
	readonly leave: () => void;
	readonly performScreenEffect: (effect: ScreenEffect) => void;
}

export const useScreenEffects = (hold: ScreenEffectsHold): ScreenEffects => {
	const { exit, waitUntilRenderFlush } = useApp();
	const leave = (): void => {
		if (hold.platform.leaveTo === "exit") {
			/* the frame the key just set up (セーブしました on a suspend) is drawn before the app ends */
			void waitUntilRenderFlush().then(() => exit());
			return;
		}
		hold.setSession(undefined);
		hold.setScreen(TITLE_SCREEN);
	};
	const performScreenEffect = (effect: ScreenEffect): void => {
		switch (effect.type) {
			case "start-run":
				hold.platform.savePlayerName(effect.playerName);
				hold.setLastPlayerName(effect.playerName);
				hold.setSession(createNewSession(effect.seed, effect.playerName));
				return;
			case "resume-run":
				if (hold.savedRun !== undefined) {
					hold.platform.deleteSave();
					hold.setSession(hold.savedRun);
					hold.setSavedRun(undefined);
				}
				return;
			case "quit-run":
				hold.performPlayerAction({ type: "quit" });
				return;
			case "exit-app":
				leave();
				return;
			case "choose-language":
				hold.saveLanguage(effect.language);
				return;
		}
	};
	return { leave, performScreenEffect };
};
