import { describe, expect, it } from "vitest";
import { calculateTextWidth, paginateBlocks, wrapText } from "./pagination.ts";

describe("calculateTextWidth", () => {
	it("counts ASCII as one column and Japanese or emoji as two", () => {
		expect(calculateTextWidth("AC 8")).toBe(4);
		expect(calculateTextWidth("ゾンビ")).toBe(6);
		expect(calculateTextWidth("🧟")).toBe(2);
	});
});

describe("wrapText", () => {
	it("breaks Japanese text at the width", () => {
		expect(wrapText("あいうえお", 4)).toEqual(["あい", "うえ", "お"]);
	});

	it("keeps a no-line-start character on the line before", () => {
		expect(wrapText("あい。う", 4)).toEqual(["あい。", "う"]);
	});

	it("keeps Chinese full-width punctuation off a line's start too", () => {
		expect(wrapText("你好，世界", 4)).toEqual(["你好，", "世界"]);
	});

	it("never splits an ASCII number or word", () => {
		expect(wrapText("あいう70あ", 7)).toEqual(["あいう", "70あ"]);
		expect(wrapText("攻撃1d8", 6)).toEqual(["攻撃", "1d8"]);
	});

	it("drops a space left at the start of a line", () => {
		expect(wrapText("ab cd", 2)).toEqual(["ab", "cd"]);
	});

	it("returns one empty line for empty text", () => {
		expect(wrapText("", 10)).toEqual([""]);
	});
});

describe("paginateBlocks", () => {
	it("keeps blocks whole, separated by a blank line, never a blank at a page's top", () => {
		const pages = paginateBlocks([["a", "b"], ["c", "d"], ["e"]], 5, "");
		expect(pages).toEqual([["a", "b", "", "c", "d"], ["e"]]);
	});

	it("continues a block longer than a page on the next one", () => {
		expect(paginateBlocks([["a", "b", "c"]], 2, "")).toEqual([
			["a", "b"],
			["c"],
		]);
	});

	it("returns one empty page when there is nothing", () => {
		expect(paginateBlocks([], 3, "")).toEqual([[]]);
	});
});
