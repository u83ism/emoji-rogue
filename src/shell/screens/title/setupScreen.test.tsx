import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../../i18n/wording.ts";
import { SetupScreen } from "./setupScreen.tsx";

describe("SetupScreen", () => {
	it("shows the typed name and seed, marking the field being typed into", () => {
		const frame =
			render(
				<SetupScreen
					wording={JA_WORDING}
					nameText="ゆうやみ"
					seedText="42"
					field="name"
					showsSeedError={false}
					width={80}
					height={20}
				/>,
			).lastFrame() ?? "";
		expect(frame).toContain("冒険の準備");
		expect(frame).toContain("▶ 名前:   ゆうやみ");
		expect(frame).toContain("  シード: 42");
	});

	it("shows the error once a seed of 0 was rejected", () => {
		const frame =
			render(
				<SetupScreen
					wording={JA_WORDING}
					nameText=""
					seedText="0"
					field="seed"
					showsSeedError
					width={80}
					height={20}
				/>,
			).lastFrame() ?? "";
		expect(frame).toContain("▶ シード: 0");
		expect(frame).toContain("1以上の数");
	});
});
