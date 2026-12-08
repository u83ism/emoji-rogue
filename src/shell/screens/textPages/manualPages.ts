import type { Wording } from "../../i18n/wording.ts";
import {
	BLANK_PAGE_LINE,
	calculateTextWidth,
	PAGE_BODY_LINES,
	type PageLine,
	paginateBlocks,
} from "./pagination.ts";

// The 操作方法 screen's pages: its sections (the words are in
// i18n/ja/textPageText.ts) laid out as label and key columns.

export interface ManualSection {
	readonly title: string;
	readonly rows: readonly (readonly [label: string, keys: string])[];
}

const calculateLabelColumnWidth = (
	sections: readonly ManualSection[],
): number =>
	Math.max(
		...sections.flatMap(({ rows }) =>
			rows.map(([label]) => calculateTextWidth(label)),
		),
	) + 2;

const formatRow = (label: string, keys: string, labelWidth: number): string =>
	`  ${label}${" ".repeat(labelWidth - calculateTextWidth(label))}${keys}`;

/** The manual's pages: one block per section, the note on its own at the end. */
export const buildManualPages = (
	wording: Wording,
): readonly (readonly PageLine[])[] => {
	const { MANUAL_NOTE, MANUAL_SECTIONS } = wording.textPageText;
	const labelWidth = calculateLabelColumnWidth(MANUAL_SECTIONS);
	return paginateBlocks(
		[
			...MANUAL_SECTIONS.map(({ title, rows }): readonly PageLine[] => [
				{ text: title, tone: "heading" },
				...rows.map(
					([label, keys]): PageLine => ({
						text: formatRow(label, keys, labelWidth),
						tone: "body",
					}),
				),
			]),
			[{ text: MANUAL_NOTE, tone: "note" }],
		],
		PAGE_BODY_LINES,
		BLANK_PAGE_LINE,
	);
};
