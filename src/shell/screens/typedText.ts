import { calculateTextWidth } from "./textPages/pagination.ts";

// Editing a line the player types — a name on 冒険の準備, an item's
// nickname in the inventory. A paste arrives as one input of many
// characters, like an IME's commit.

const FIRST_PRINTABLE_CODE = 0x20;
const DELETE_CODE = 0x7f;

/**
 * `text` without C0 controls and DEL: keys like Tab or Ctrl+letter arrive
 * as these, and a pasted line ends in one — never part of what is typed.
 */
export const removeControlCharacters = (text: string): string =>
	Array.from(text)
		.filter((character) => {
			const code = character.codePointAt(0) ?? 0;
			return code >= FIRST_PRINTABLE_CODE && code !== DELETE_CODE;
		})
		.join("");

/**
 * `text` after one keypress: the last character taken off on `erases`
 * (Backspace or Delete), otherwise `input` added character by character
 * while the whole still fits in `maxColumns` display columns.
 */
export const editTypedText = (
	text: string,
	input: string,
	erases: boolean,
	maxColumns: number,
): string => {
	if (erases) {
		return Array.from(text).slice(0, -1).join("");
	}
	return Array.from(removeControlCharacters(input)).reduce(
		(current, character) =>
			calculateTextWidth(current + character) <= maxColumns
				? current + character
				: current,
		text,
	);
};
