import { describe, expect, it } from "vitest";
import { editTypedText, removeControlCharacters } from "./typedText.ts";

describe("removeControlCharacters", () => {
	it("drops C0 controls and DEL, keeping everything printable", () => {
		expect(removeControlCharacters("a\tb\r\n\u007fたぶん")).toBe("abたぶん");
	});
});

describe("editTypedText", () => {
	it("adds what was typed while it fits, counting wide characters as two columns", () => {
		expect(editTypedText("ab", "c", false, 4)).toBe("abc");
		expect(editTypedText("ab", "たぶん", false, 4)).toBe("abた");
	});

	it("takes the last character off on Backspace or Delete", () => {
		expect(editTypedText("たぶん", "", true, 10)).toBe("たぶ");
		expect(editTypedText("", "", true, 10)).toBe("");
	});
});
