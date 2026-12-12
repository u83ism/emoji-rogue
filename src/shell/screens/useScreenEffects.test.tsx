import { Text } from "ink";
import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { createNewSession } from "../session.ts";
import type { ScreenEffect } from "./screenTypes.ts";
import {
	type ScreenEffects,
	type ScreenEffectsHold,
	useScreenEffects,
} from "./useScreenEffects.ts";

/** Runs the hook with `hold` and hands its functions out to the test. */
const Probe = ({
	hold,
	onEffects,
}: {
	readonly hold: ScreenEffectsHold;
	readonly onEffects: (effects: ScreenEffects) => void;
}) => {
	onEffects(useScreenEffects(hold));
	return <Text>probe</Text>;
};

/** A hold that records every call, by name. */
const buildHold = (
	leaveTo: "exit" | "title",
	savedRun = createNewSession(7, "ゆうやみ"),
): { readonly hold: ScreenEffectsHold; readonly calls: string[] } => {
	const calls: string[] = [];
	const record = (name: string) => (): void => {
		calls.push(name);
	};
	return {
		calls,
		hold: {
			platform: {
				leaveTo,
				savePlayerName: (name) => calls.push(`savePlayerName:${name}`),
				deleteSave: record("deleteSave"),
			},
			savedRun,
			setSavedRun: (run) => calls.push(`setSavedRun:${run === undefined}`),
			setScreen: (screen) => calls.push(`setScreen:${screen.kind}`),
			setLastPlayerName: record("setLastPlayerName"),
			setSession: (update) =>
				calls.push(`setSession:${update === undefined ? "none" : "run"}`),
			performPlayerAction: (command) =>
				calls.push(`performPlayerAction:${command.type}`),
			saveLanguage: (language) => calls.push(`saveLanguage:${language}`),
		},
	};
};

const perform = (hold: ScreenEffectsHold, effect: ScreenEffect): void => {
	let effects: ScreenEffects | undefined;
	const view = render(
		<Probe
			hold={hold}
			onEffects={(latest) => {
				effects = latest;
			}}
		/>,
	);
	effects?.performScreenEffect(effect);
	view.unmount();
};

describe("useScreenEffects", () => {
	it("starts a run under the chosen name, remembering the name", () => {
		const { hold, calls } = buildHold("title");
		perform(hold, { type: "start-run", seed: 1, playerName: "ゆうやみ" });
		expect(calls).toEqual([
			"savePlayerName:ゆうやみ",
			"setLastPlayerName",
			"setSession:run",
		]);
	});

	it("resumes the saved run, deleting the save", () => {
		const { hold, calls } = buildHold("title");
		perform(hold, { type: "resume-run" });
		expect(calls).toEqual(["deleteSave", "setSession:run", "setSavedRun:true"]);
	});

	it("quits the run as a player action, and chooses the language", () => {
		const { hold, calls } = buildHold("title");
		perform(hold, { type: "quit-run" });
		perform(hold, { type: "choose-language", language: "en" });
		expect(calls).toEqual(["performPlayerAction:quit", "saveLanguage:en"]);
	});

	it("leaves to the title on a platform that does", () => {
		const { hold, calls } = buildHold("title");
		perform(hold, { type: "exit-app" });
		expect(calls).toEqual(["setSession:none", "setScreen:title"]);
	});
});
