import { Text } from "ink";
import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import {
	calculateHpGaugeFill,
	HP_GAUGE_CELLS,
	HpGauge,
	toHpColor,
} from "./hpGauge.tsx";

describe("calculateHpGaugeFill", () => {
	it("fills one cell per tenth of max HP, full at full HP", () => {
		expect(calculateHpGaugeFill(12, 12, 10)).toBe(10);
		expect(calculateHpGaugeFill(6, 12, 10)).toBe(5);
	});

	it("rounds up, so the bar never empties while any HP is left", () => {
		expect(calculateHpGaugeFill(1, 100, 10)).toBe(1);
		expect(calculateHpGaugeFill(11, 12, 10)).toBe(10);
		expect(calculateHpGaugeFill(0, 12, 10)).toBe(0);
	});

	it("never overflows the bar or divides by a zero max", () => {
		expect(calculateHpGaugeFill(15, 12, 10)).toBe(10);
		expect(calculateHpGaugeFill(5, 0, 10)).toBe(0);
	});
});

describe("toHpColor", () => {
	it("is green above half, yellow down to a quarter, red below", () => {
		expect(toHpColor(40, 40)).toBe("green");
		expect(toHpColor(21, 40)).toBe("green");
		expect(toHpColor(20, 40)).toBe("yellow");
		expect(toHpColor(11, 40)).toBe("yellow");
		expect(toHpColor(10, 40)).toBe("red");
	});

	it("keeps the old warning: red at 3 HP and under whatever the max", () => {
		expect(toHpColor(3, 6)).toBe("red");
		expect(toHpColor(4, 6)).toBe("green");
	});
});

describe("HpGauge", () => {
	it("shows the number, then a bar of exactly HP_GAUGE_CELLS cells", () => {
		/* followed by text, as in the status bar: Ink trims a line's trailing spaces, and without color the bar is spaces */
		const view = render(
			<Text>
				<HpGauge hp={6} maxHp={12} />|
			</Text>,
		);
		const frame = view.lastFrame() ?? "";
		view.unmount();
		expect(frame).toContain("💓 6/12");
		expect(frame).toContain(`6/12 ${" ".repeat(HP_GAUGE_CELLS)}|`);
	});

	it("keeps the bar at HP_GAUGE_CELLS cells while a hit's trail shows", () => {
		const view = render(
			<Text>
				<HpGauge hp={12} maxHp={12} />|
			</Text>,
		);
		view.rerender(
			<Text>
				<HpGauge hp={3} maxHp={12} />|
			</Text>,
		);
		const frame = view.lastFrame() ?? "";
		view.unmount();
		expect(frame).toContain(`3/12 ${" ".repeat(HP_GAUGE_CELLS)}|`);
	});
});
