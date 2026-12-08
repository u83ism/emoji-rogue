import { describe, expect, it } from "vitest";
import type { ScreenKey } from "../screenTypes.ts";
import { toLanguageStep } from "./languageSteps.ts";

const NO_KEY: ScreenKey = {
	upArrow: false,
	downArrow: false,
	leftArrow: false,
	rightArrow: false,
	return: false,
	escape: false,
	backspace: false,
	delete: false,
};

describe("toLanguageStep", () => {
	it("moves the cursor within the four languages", () => {
		expect(
			toLanguageStep(0, "", { ...NO_KEY, downArrow: true }).screen,
		).toEqual({ kind: "language", cursor: 1 });
		expect(toLanguageStep(3, "j", NO_KEY).screen).toEqual({
			kind: "language",
			cursor: 3,
		});
	});

	it("chooses the language under the cursor on Enter", () => {
		expect(toLanguageStep(2, "", { ...NO_KEY, return: true })).toEqual({
			screen: { kind: "title", cursor: 0 },
			effect: { type: "choose-language", language: "zh-Hans" },
		});
	});

	it("goes back to the title on Esc without choosing", () => {
		expect(toLanguageStep(1, "", { ...NO_KEY, escape: true })).toEqual({
			screen: { kind: "title", cursor: 0 },
		});
	});
});
