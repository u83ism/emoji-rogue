import { Text } from "ink";
import { render } from "ink-testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	calculateHpTrailCells,
	type HpTrail,
	toNextHpTrail,
	useHpTrailCells,
} from "./hpTrail.ts";

describe("toNextHpTrail", () => {
	const trail: HpTrail = { hp: 10, fromHp: 10, drops: 0 };

	it("keeps the same trail while HP stays", () => {
		expect(toNextHpTrail(trail, 10)).toBe(trail);
	});

	it("starts a trail from the HP before a drop, counting the drop", () => {
		expect(toNextHpTrail(trail, 7)).toEqual({ hp: 7, fromHp: 10, drops: 1 });
		expect(toNextHpTrail({ hp: 7, fromHp: 10, drops: 1 }, 4)).toEqual({
			hp: 4,
			fromHp: 7,
			drops: 2,
		});
	});

	it("clears the trail when HP rises", () => {
		expect(toNextHpTrail({ hp: 7, fromHp: 10, drops: 1 }, 8)).toEqual({
			hp: 8,
			fromHp: 8,
			drops: 1,
		});
	});
});

describe("calculateHpTrailCells", () => {
	it("keeps every lost cell for a moment, then shrinks them away", () => {
		expect(calculateHpTrailCells(8, 5, 0)).toBe(3);
		expect(calculateHpTrailCells(8, 5, 399)).toBe(3);
		expect(calculateHpTrailCells(8, 5, 550)).toBe(2);
		expect(calculateHpTrailCells(8, 5, 700)).toBe(0);
		expect(calculateHpTrailCells(8, 5, Number.POSITIVE_INFINITY)).toBe(0);
	});

	it("has nothing to show when no cell was lost", () => {
		expect(calculateHpTrailCells(5, 5, 0)).toBe(0);
	});
});

/** Draws the trail cells of an HP out of 10, one cell per HP. */
const Probe = ({ hp }: { readonly hp: number }) => (
	<Text>{useHpTrailCells(hp, (fromHp) => fromHp)}</Text>
);

/** Lets `ms` pass on the fake clock, then runs a few ticks. */
const letTimePass = async (ms: number): Promise<void> => {
	vi.setSystemTime(Date.now() + ms);
	await vi.advanceTimersByTimeAsync(100);
};

describe("useHpTrailCells", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("shows nothing at first, the lost cells after a hit, then nothing again", async () => {
		vi.useFakeTimers();
		const view = render(<Probe hp={10} />);
		expect(view.lastFrame()).toBe("0");
		view.rerender(<Probe hp={6} />);
		expect(view.lastFrame()).toBe("4");
		await letTimePass(1000);
		expect(view.lastFrame()).toBe("0");
		view.unmount();
	});

	it("shows nothing when HP rises", () => {
		const view = render(<Probe hp={6} />);
		view.rerender(<Probe hp={9} />);
		expect(view.lastFrame()).toBe("0");
		view.unmount();
	});
});
