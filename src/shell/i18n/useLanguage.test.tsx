import { Text } from "ink";
import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import type { Language } from "./language.ts";
import { type LanguageHold, useLanguage } from "./useLanguage.ts";

describe("useLanguage", () => {
	it("starts in the loaded language and switches, saving the choice", () => {
		const saved: Language[] = [];
		let hold: LanguageHold | undefined;
		const Probe = () => {
			hold = useLanguage({
				loadLanguage: () => "ja",
				saveLanguage: (language) => {
					saved.push(language);
				},
				readLicenseText: () => "Copyright (c) 2026",
			});
			return <Text>{hold.wording.titleText.TITLE_MENU_LABELS.new}</Text>;
		};
		const view = render(<Probe />);
		expect(view.lastFrame()).toBe("はじめから");
		hold?.saveLanguage("en");
		view.rerender(<Probe />);
		expect(view.lastFrame()).toBe("New game");
		expect(saved).toEqual(["en"]);
		expect(hold?.pages.manual.length).toBeGreaterThan(0);
		view.unmount();
	});
});
