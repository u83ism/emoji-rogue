import type { Key } from "ink";
import { describe, expect, it } from "vitest";
import { isFullWidthInput, toAction, toCommand } from "./keymap.ts";

const buildKey = (overrides: Partial<Key> = {}): Key => ({
	upArrow: false,
	downArrow: false,
	leftArrow: false,
	rightArrow: false,
	pageDown: false,
	pageUp: false,
	return: false,
	escape: false,
	ctrl: false,
	shift: false,
	tab: false,
	backspace: false,
	delete: false,
	meta: false,
	home: false,
	end: false,
	super: false,
	hyper: false,
	capsLock: false,
	numLock: false,
	eventType: "press",
	...overrides,
});

describe("toAction", () => {
	it("maps arrow keys to moves", () => {
		expect(toAction("", buildKey({ upArrow: true }))).toEqual({
			type: "move",
			payload: { direction: "north" },
		});
		expect(toAction("", buildKey({ downArrow: true }))).toEqual({
			type: "move",
			payload: { direction: "south" },
		});
		expect(toAction("", buildKey({ leftArrow: true }))).toEqual({
			type: "move",
			payload: { direction: "west" },
		});
		expect(toAction("", buildKey({ rightArrow: true }))).toEqual({
			type: "move",
			payload: { direction: "east" },
		});
	});

	it("maps vi keys (hjkl) to moves", () => {
		expect(toAction("k", buildKey())).toEqual({
			type: "move",
			payload: { direction: "north" },
		});
		expect(toAction("j", buildKey())).toEqual({
			type: "move",
			payload: { direction: "south" },
		});
		expect(toAction("h", buildKey())).toEqual({
			type: "move",
			payload: { direction: "west" },
		});
		expect(toAction("l", buildKey())).toEqual({
			type: "move",
			payload: { direction: "east" },
		});
	});

	it("maps yubn to the diagonals, as original Rogue", () => {
		expect(toAction("y", buildKey())).toEqual({
			type: "move",
			payload: { direction: "northwest" },
		});
		expect(toAction("u", buildKey())).toEqual({
			type: "move",
			payload: { direction: "northeast" },
		});
		expect(toAction("b", buildKey())).toEqual({
			type: "move",
			payload: { direction: "southwest" },
		});
		expect(toAction("n", buildKey())).toEqual({
			type: "move",
			payload: { direction: "southeast" },
		});
	});

	it("maps the number pad, with NumLock on (digits) or off (Home/PageUp/End/PageDown)", () => {
		const moveOf = (input: string, key = buildKey()) => toAction(input, key);
		expect(moveOf("8")).toEqual({
			type: "move",
			payload: { direction: "north" },
		});
		expect(moveOf("7")).toEqual({
			type: "move",
			payload: { direction: "northwest" },
		});
		expect(moveOf("3")).toEqual({
			type: "move",
			payload: { direction: "southeast" },
		});
		expect(moveOf("", buildKey({ home: true }))).toEqual({
			type: "move",
			payload: { direction: "northwest" },
		});
		expect(moveOf("", buildKey({ pageUp: true }))).toEqual({
			type: "move",
			payload: { direction: "northeast" },
		});
		expect(moveOf("", buildKey({ end: true }))).toEqual({
			type: "move",
			payload: { direction: "southwest" },
		});
		expect(moveOf("", buildKey({ pageDown: true }))).toEqual({
			type: "move",
			payload: { direction: "southeast" },
		});
		/* 5, the pad's centre, means nothing */
		expect(moveOf("5")).toBeUndefined();
	});

	it("maps period and space to wait", () => {
		expect(toAction(".", buildKey())).toEqual({ type: "wait" });
		expect(toAction(" ", buildKey())).toEqual({ type: "wait" });
	});

	it("maps s to search and S to save, as original Rogue", () => {
		expect(toAction("s", buildKey())).toEqual({ type: "search" });
		expect(toAction("S", buildKey())).toEqual({ type: "save" });
	});

	it("leaves quitting to the shell's confirmation and unbound keys undefined", () => {
		expect(toAction("q", buildKey())).toBeUndefined();
		expect(toAction("Q", buildKey())).toBeUndefined();
		expect(toAction("x", buildKey())).toBeUndefined();
		expect(toAction("", buildKey({ escape: true }))).toBeUndefined();
	});

	it("does not treat full-width input as an action", () => {
		expect(toAction("　", buildKey())).toBeUndefined(); /* full-width space */
		expect(toAction("ｑ", buildKey())).toBeUndefined();
	});
});

describe("toCommand", () => {
	const dash = (direction: string) => ({
		type: "dash",
		payload: { direction },
	});

	it("runs with Shift and hjkl/yubn, original Rogue's HJKL/YUBN", () => {
		expect(toCommand("L", buildKey())).toEqual(dash("east"));
		expect(toCommand("H", buildKey())).toEqual(dash("west"));
		expect(toCommand("Y", buildKey())).toEqual(dash("northwest"));
		expect(toCommand("N", buildKey())).toEqual(dash("southeast"));
	});

	it("runs with Shift and an arrow key, or the number pad's Home/PageUp/End/PageDown", () => {
		expect(toCommand("", buildKey({ shift: true, upArrow: true }))).toEqual(
			dash("north"),
		);
		expect(toCommand("", buildKey({ shift: true, leftArrow: true }))).toEqual(
			dash("west"),
		);
		expect(toCommand("", buildKey({ shift: true, pageDown: true }))).toEqual(
			dash("southeast"),
		);
	});

	it("walks with an arrow key alone", () => {
		expect(toCommand("", buildKey({ upArrow: true }))).toEqual({
			type: "move",
			payload: { direction: "north" },
		});
	});

	it("is toAction for every other key", () => {
		expect(toCommand("l", buildKey())).toEqual(toAction("l", buildKey()));
		expect(toCommand("S", buildKey())).toEqual({ type: "save" });
		expect(toCommand("M", buildKey())).toBeUndefined();
	});
});

describe("isFullWidthInput", () => {
	it("detects what a full-width-mode IME emits", () => {
		expect(isFullWidthInput("　")).toBe(true); /* U+3000 from the space key */
		expect(isFullWidthInput("。")).toBe(true);
		expect(isFullWidthInput("ｑ")).toBe(true);
		expect(isFullWidthInput("てすと")).toBe(true); /* committed composition */
		expect(isFullWidthInput("漢字")).toBe(true);
	});

	it("stays quiet on half-width keys and empty input", () => {
		expect(isFullWidthInput(" ")).toBe(false);
		expect(isFullWidthInput("q")).toBe(false);
		expect(isFullWidthInput(".")).toBe(false);
		expect(isFullWidthInput("")).toBe(false);
	});
});
