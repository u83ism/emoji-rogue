import type {
	CatalogEntry,
	CatalogSection,
} from "../../catalog/catalogEntries.ts";
import {
	BLANK_PAGE_LINE,
	PAGE_BODY_LINES,
	PAGE_WRAP_WIDTH,
	type PageLine,
	paginateBlocks,
	wrapText,
} from "./pagination.ts";

// The 図鑑 screen's pages: each catalog section (敵, アイテム, 武器, 防具,
// 罠) paged on its own, one entry per block — the emoji and name as the
// heading, the short columns and the description wrapped below it. Not a
// table (本人, 2026-11-28): nothing after the emoji is column-aligned, so a
// terminal drawing an emoji one column narrow shifts only that line's tail.

const INDENT = "  ";
const FIELD_SEPARATOR = " / ";

export interface CatalogPage {
	readonly sectionTitle: string;
	/** This page's position within its section, 0-based. */
	readonly sectionPage: number;
	readonly sectionPageCount: number;
	readonly lines: readonly PageLine[];
}

const wrapIndented = (text: string, tone: PageLine["tone"]): PageLine[] =>
	wrapText(text, PAGE_WRAP_WIDTH - INDENT.length).map((line) => ({
		text: INDENT + line,
		tone,
	}));

/**
 * Fields every entry of a section has word for word (all 8 traps share one
 * placement rule) — said once at the section's top instead of 8 times.
 */
const findSharedFields = (
	entries: readonly CatalogEntry[],
): ReadonlySet<string> => {
	const [first, ...rest] = entries;
	if (first === undefined || rest.length === 0) {
		return new Set();
	}
	return new Set(
		first.fields.filter((field) =>
			rest.every((entry) => entry.fields.includes(field)),
		),
	);
};

const toEntryBlock = (
	entry: CatalogEntry,
	sharedFields: ReadonlySet<string>,
): readonly PageLine[] => {
	const fields = entry.fields.filter((field) => !sharedFields.has(field));
	return [
		entry.glyph === undefined
			? { text: entry.name, tone: "heading" }
			: { glyph: entry.glyph, text: entry.name, tone: "heading" },
		...(fields.length > 0
			? wrapIndented(fields.join(FIELD_SEPARATOR), "note")
			: []),
		...(entry.description === undefined
			? []
			: wrapIndented(entry.description, "body")),
	];
};

const buildSectionPages = (section: CatalogSection): readonly CatalogPage[] => {
	const sharedFields = findSharedFields(section.entries);
	/* The section's prose is one block, so it flows across pages instead of
	 * leaving a page mostly empty before a paragraph too long for the rest
	 * of it; entries stay whole. */
	const introBlock = [...section.paragraphs, ...sharedFields].flatMap(
		(paragraph, index): readonly PageLine[] => [
			...(index === 0 ? [] : [BLANK_PAGE_LINE]),
			...wrapText(paragraph, PAGE_WRAP_WIDTH).map(
				(text): PageLine => ({ text, tone: "note" }),
			),
		],
	);
	const blocks = [
		...(introBlock.length > 0 ? [introBlock] : []),
		...section.entries.map((entry) => toEntryBlock(entry, sharedFields)),
	];
	const pages = paginateBlocks(blocks, PAGE_BODY_LINES, BLANK_PAGE_LINE);
	return pages.map((lines, sectionPage) => ({
		sectionTitle: section.title,
		sectionPage,
		sectionPageCount: pages.length,
		lines,
	}));
};

/** Every section's pages, in catalog order. */
export const buildCatalogPages = (
	sections: readonly CatalogSection[],
): readonly CatalogPage[] => sections.flatMap(buildSectionPages);

/** Where each section's first page is in `pages` — the ↑↓ section jumps. */
export const findCatalogSectionStarts = (
	pages: readonly CatalogPage[],
): readonly number[] =>
	pages.flatMap((page, index) => (page.sectionPage === 0 ? [index] : []));
