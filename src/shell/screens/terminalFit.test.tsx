import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { JA_WORDING } from "../i18n/wording.ts";
import {
	isTerminalLargeEnough,
	REQUIRED_COLUMNS,
	REQUIRED_ROWS,
	TerminalTooSmall,
} from "./terminalFit.tsx";

describe("isTerminalLargeEnough", () => {
	it("needs the whole 80x24 map at two columns a tile, plus the rows around it", () => {
		expect(REQUIRED_COLUMNS).toBe(160);
		expect(REQUIRED_ROWS).toBe(32);
		expect(isTerminalLargeEnough({ columns: 160, rows: 32 })).toBe(true);
		expect(isTerminalLargeEnough({ columns: 159, rows: 32 })).toBe(false);
		expect(isTerminalLargeEnough({ columns: 200, rows: 29 })).toBe(false);
	});

	it("lets an unknown size (not a terminal) through", () => {
		expect(isTerminalLargeEnough(undefined)).toBe(true);
	});
});

describe("TerminalTooSmall", () => {
	it("says the current size and the size needed", () => {
		const frame =
			render(
				<TerminalTooSmall
					wording={JA_WORDING}
					size={{ columns: 120, rows: 30 }}
				/>,
			).lastFrame() ?? "";
		const text = frame.replaceAll("\n", "");
		expect(text).toContain("120桁×30行");
		expect(text).toContain("160桁×32行以上");
	});
});
