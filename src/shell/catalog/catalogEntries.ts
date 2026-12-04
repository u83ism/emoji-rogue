import { buildCatalogMarkdown } from "./catalog.ts";

// The in-game 図鑑 (shell/screens/textPages/catalogPages.ts) reads the same document
// as docs/catalog.md and demo/catalog.html, split back into sections and
// one entry per table row — so the three can never disagree, and adding a
// kind to the catalog adds it to the in-game pages with no screen code
// touched. Only the Markdown subset buildCatalogMarkdown emits is read
// (`##` headings, one-line paragraphs, pipe tables), same as catalogHtml.ts.

/** Table columns whose value is a sentence: shown as the entry's description instead of a short field. */
const DESCRIPTION_COLUMNS = new Set(["習性", "効果", "備考"]);
const GLYPH_COLUMN = "絵文字";
const NAME_COLUMN = "名前";

export interface CatalogEntry {
	readonly glyph: string | undefined;
	readonly name: string;
	/** Short columns as "見出し 値" pairs, in table order. */
	readonly fields: readonly string[];
	readonly description: string | undefined;
}

export interface CatalogSection {
	/** The section heading without the "一覧" / "の種類" suffix — e.g. "敵". */
	readonly title: string;
	readonly paragraphs: readonly string[];
	readonly entries: readonly CatalogEntry[];
}

const SECTION_SUFFIX_PATTERN = /(一覧|の種類)$/;

const splitTableRow = (line: string): readonly string[] =>
	line
		.slice(1, -1)
		.split("|")
		.map((cell) => cell.trim());

const toEntry = (
	header: readonly string[],
	cells: readonly string[],
): CatalogEntry => {
	const findCell = (column: string): string | undefined => {
		const index = header.indexOf(column);
		return index === -1 ? undefined : cells[index];
	};
	const fields = header.flatMap((column, index) => {
		const value = cells[index] ?? "";
		const isShortField =
			column !== GLYPH_COLUMN &&
			column !== NAME_COLUMN &&
			!DESCRIPTION_COLUMNS.has(column);
		return isShortField && value !== "" ? [`${column} ${value}`] : [];
	});
	const description = header
		.filter((column) => DESCRIPTION_COLUMNS.has(column))
		.map((column) => findCell(column) ?? "")
		.find((value) => value !== "");
	return {
		glyph: findCell(GLYPH_COLUMN),
		name: findCell(NAME_COLUMN) ?? "",
		fields,
		description,
	};
};

/** Reads `markdown` (buildCatalogMarkdown's format) back into sections. */
export const parseCatalogSections = (
	markdown: string,
): readonly CatalogSection[] => {
	const sections: { title: string; paragraphs: string[]; rows: string[] }[] =
		[];
	for (const line of markdown.split("\n")) {
		if (line.startsWith("## ")) {
			sections.push({
				title: line.slice(3).replace(SECTION_SUFFIX_PATTERN, ""),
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
			entries: bodyRows.map((row) => toEntry(header, splitTableRow(row))),
		};
	});
};

/** The catalog's sections, from the same document as docs/catalog.md. */
export const buildCatalogSections = (): readonly CatalogSection[] =>
	parseCatalogSections(buildCatalogMarkdown());
