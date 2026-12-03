import {
	BLANK_PAGE_LINE,
	PAGE_BODY_LINES,
	type PageLine,
	paginateBlocks,
	wrapText,
} from "./pagination.ts";

// The ライセンス screen's pages: license.txt as it is, a paragraph (the
// text between blank lines) kept on one page where it fits. The notices
// are laid out for 80 columns, wider than the manual's 76, so they wrap
// only past the page's own width instead of being re-flowed.

const LICENSE_WRAP_WIDTH = 156;
const TAB_AS_SPACES = "    ";

const toParagraphs = (text: string): readonly (readonly string[])[] =>
	text
		.replaceAll("\r\n", "\n")
		.replaceAll("\t", TAB_AS_SPACES)
		.split(/\n(?:[ ]*\n)+/)
		.map((paragraph) => paragraph.split("\n").map((line) => line.trimEnd()))
		.filter((lines) => lines.some((line) => line !== ""));

/** `text` (license.txt) paged to the text screens' height. */
export const buildLicensePages = (
	text: string,
): readonly (readonly PageLine[])[] =>
	paginateBlocks(
		toParagraphs(text).map((lines): readonly PageLine[] =>
			lines.flatMap((line) =>
				wrapText(line, LICENSE_WRAP_WIDTH).map(
					(wrapped): PageLine => ({ text: wrapped, tone: "body" }),
				),
			),
		),
		PAGE_BODY_LINES,
		BLANK_PAGE_LINE,
	);
