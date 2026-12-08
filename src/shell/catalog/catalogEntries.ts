import type { Wording } from "../i18n/wording.ts";
import { buildCatalogMarkdown } from "./catalog.ts";
import type { CatalogText } from "./catalogText.ts";

// The in-game 図鑑 (shell/screens/textPages/catalogPages.ts) reads the same document
// as docs/catalog.md and demo/catalog.html, split back into sections and
// one entry per table row — so the three can never disagree, and adding a
// kind to the catalog adds it to the in-game pages with no screen code
// touched. Only the Markdown subset buildCatalogMarkdown emits is read
// (`##` headings, one-line paragraphs, pipe tables), same as catalogHtml.ts.
// Which columns are the glyph, the name and the sentences is the language's
// (CatalogText.reading).

type Reading = CatalogText["reading"];

/** `heading` without the first of `suffixes` it ends with. */
const removeSuffix = (heading: string, suffixes: readonly string[]): string => {
	const suffix = suffixes.find((candidate) => heading.endsWith(candidate));
	return suffix === undefined ? heading : heading.slice(0, -suffix.length);
};

export interface CatalogEntry {
	readonly glyph: string | undefined;
	readonly name: string;
	/** Short columns as "見出し 値" pairs, in table order. */
	readonly fields: readonly string[];
	readonly description: string | undefined;
}

export interface CatalogSection {
	/** The section heading without its suffix (reading.sectionSuffixes) — e.g. "敵". */
	readonly title: string;
	readonly paragraphs: readonly string[];
	readonly entries: readonly CatalogEntry[];
}

const splitTableRow = (line: string): readonly string[] =>
	line
		.slice(1, -1)
		.split("|")
		.map((cell) => cell.trim());

const toEntry = (
	header: readonly string[],
	cells: readonly string[],
	reading: Reading,
): CatalogEntry => {
	const isDescription = (column: string): boolean =>
		reading.descriptionColumns.includes(column);
	const findCell = (column: string): string | undefined => {
		const index = header.indexOf(column);
		return index === -1 ? undefined : cells[index];
	};
	const fields = header.flatMap((column, index) => {
		const value = cells[index] ?? "";
		const isShortField =
			column !== reading.glyphColumn &&
			column !== reading.nameColumn &&
			!isDescription(column);
		return isShortField && value !== "" ? [`${column} ${value}`] : [];
	});
	const description = header
		.filter(isDescription)
		.map((column) => findCell(column) ?? "")
		.find((value) => value !== "");
	return {
		glyph: findCell(reading.glyphColumn),
		name: findCell(reading.nameColumn) ?? "",
		fields,
		description,
	};
};

/** Reads `markdown` (buildCatalogMarkdown's format) back into sections. */
export const parseCatalogSections = (
	markdown: string,
	reading: Reading,
): readonly CatalogSection[] => {
	const sections: { title: string; paragraphs: string[]; rows: string[] }[] =
		[];
	for (const line of markdown.split("\n")) {
		if (line.startsWith("## ")) {
			sections.push({
				title: removeSuffix(line.slice(3), reading.sectionSuffixes),
				paragraphs: [],
				rows: [],
			});
			continue;
		}
		const section = sections.at(-1);
		if (section === undefined || line === "") {
			continue;
		}
		if (line.startsWith("|")) {
			section.rows.push(line);
		} else {
			section.paragraphs.push(line);
		}
	}
	return sections.map(({ title, paragraphs, rows }) => {
		const [headerRow = "", , ...bodyRows] = rows;
		const header = splitTableRow(headerRow);
		return {
			title,
			paragraphs,
			entries: bodyRows.map((row) =>
				toEntry(header, splitTableRow(row), reading),
			),
		};
	});
};

/** The catalog's sections in one language, from the same document as docs/catalog.md. */
export const buildCatalogSections = (
	wording: Wording,
	text: CatalogText,
): readonly CatalogSection[] =>
	parseCatalogSections(buildCatalogMarkdown(wording, text), text.reading);
