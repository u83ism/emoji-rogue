import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { TextPage } from "./textPage.tsx";

describe("TextPage", () => {
	it("draws the title with its page label, the lines with their glyphs, and the footer", () => {
		const frame =
			render(
				<TextPage
					title="図鑑: 敵"
					pageLabel="2/10"
					lines={[
						{ glyph: "🧟", text: "ゾンビ", tone: "heading" },
						{ text: "  レベル 2", tone: "note" },
					]}
					footer="Escで閉じる"
					width={80}
					height={20}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(frame).toContain("図鑑: 敵 (2/10)");
		expect(frame).toContain("🧟 ゾンビ");
		expect(frame).toContain("  レベル 2");
		expect(frame).toContain("Escで閉じる");
	});

	it("pins its height to the map's, however few lines the page has", () => {
		const frame =
			render(
				<TextPage
					title="操作方法"
					pageLabel={undefined}
					lines={[]}
					footer="Esc"
					width={80}
					height={20}
					terminalProfile="standard"
				/>,
			).lastFrame() ?? "";
		expect(frame.split("\n")).toHaveLength(20);
		expect(frame).not.toContain("(");
	});
});
