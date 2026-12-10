import { describe, expect, it } from "vitest";
import { formatRevealedText, REVEALED, toReveal } from "./reveal.ts";

const area = { width: 20, height: 10 };

describe("toReveal", () => {
	it("shows nothing at the start and everything at the end", () => {
		expect(toReveal(0, area)(0, 0)).toBe(false);
		expect(toReveal(1, area)(20, 10)).toBe(true);
	});

	it("reaches the top-left before the bottom-right", () => {
		const reveal = toReveal(0.4, area);
		expect(reveal(0, 0)).toBe(true);
		expect(reveal(20, 10)).toBe(false);
	});

	it("treats spots outside the area as its nearest edge", () => {
		const reveal = toReveal(0.5, area);
		expect(reveal(-5, -5)).toBe(reveal(0, 0));
		expect(reveal(99, 99)).toBe(reveal(20, 10));
	});
});

describe("formatRevealedText", () => {
	it("blanks the characters not reached yet, keeping the line's width", () => {
		const reveal = (x: number): boolean => x < 2;
		expect(formatRevealedText("安らか", 0, 0, reveal)).toBe("安    ");
		expect(formatRevealedText("abc", 0, 0, reveal)).toBe("ab ");
	});

	it("leaves the text as it is once everything is shown", () => {
		expect(formatRevealedText("生還!", 3, 4, REVEALED)).toBe("生還!");
	});
});
