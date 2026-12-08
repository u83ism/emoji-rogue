import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { WORDINGS } from "../../i18n/wording.ts";
import { LanguageScreen } from "./languageScreen.tsx";

describe("LanguageScreen", () => {
	it("lists every language by its own name and says who translated them", () => {
		const view = render(
			<LanguageScreen
				width={80}
				height={12}
				cursor={1}
				wording={WORDINGS.ja}
			/>,
		);
		const frame = view.lastFrame() ?? "";
		expect(frame).toContain("🌐 言語(Language)");
		expect(frame).toContain("日本語");
		expect(frame).toContain("» English «");
		expect(frame).toContain("简体中文");
		expect(frame).toContain("繁體中文");
		expect(frame).toContain("日本語以外はClaudeを利用して翻訳しています");
		view.unmount();
	});
});
