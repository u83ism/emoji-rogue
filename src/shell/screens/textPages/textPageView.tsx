import type { ReactNode } from "react";
import type { TerminalProfile } from "../../../renderer/index.ts";
import { formatSeedNotice } from "../../i18n/ja/systemMessages.ts";
import type { Screen } from "../screenTypes.ts";
import { CATALOG_KEY, MANUAL_KEY } from "../screenTypes.ts";
import { BLANK_PAGE_LINE, type PageLine } from "./pagination.ts";
import { CatalogCover, TextPage } from "./textPage.tsx";
import type { TextPages } from "./textPages.ts";

// Which text page the current screen shows (screenView.tsx picks between
// this and the other screens): the manual's, the 図鑑's cover or page, or
// the license's — with each one's title and key hints.

const MANUAL_TITLE = "操作方法";
const CATALOG_TITLE = "図鑑";
const LICENSE_TITLE = "ライセンス";
const MANUAL_FOOTER = `←→(h l)でページ / Escか${MANUAL_KEY}で閉じる`;
const LICENSE_FOOTER = "←→(h l)でページ / Escで閉じる";
const CATALOG_FOOTER = `←→(h l)でページ / ↑↓(j k)で種類 / Escで表紙 / ${CATALOG_KEY}で閉じる`;
const CATALOG_COVER_FOOTER = `↑↓(j k)で選んで Enter / Escか${CATALOG_KEY}で閉じる`;

/** The size every text page is drawn at — the map's footprint. */
export interface PageFrame {
	readonly width: number;
	readonly height: number;
	readonly terminalProfile: TerminalProfile;
}

const formatPageLabel = (index: number, count: number): string | undefined =>
	count > 1 ? `${index + 1}/${count}` : undefined;

/** The manual's last page ends with the run's seed when it was opened mid-run. */
const appendSeedNotice = (
	lines: readonly PageLine[],
	seed: number | undefined,
): readonly PageLine[] =>
	seed === undefined
		? lines
		: [
				...lines,
				BLANK_PAGE_LINE,
				{ text: formatSeedNotice(seed), tone: "note" },
			];

/**
 * The manual's, 図鑑's or license's current page — undefined on every other
 * screen. `runSeed` is the seed of the run in progress, if any.
 */
export const renderTextPage = (
	screen: Screen,
	pages: TextPages,
	frame: PageFrame,
	runSeed: number | undefined,
): ReactNode => {
	if (screen.kind === "manual" || screen.kind === "license") {
		const [title, footer, lines] =
			screen.kind === "manual"
				? [MANUAL_TITLE, MANUAL_FOOTER, pages.manual]
				: [LICENSE_TITLE, LICENSE_FOOTER, pages.license];
		return (
			<TextPage
				{...frame}
				title={title}
				pageLabel={formatPageLabel(screen.page, lines.length)}
				lines={
					screen.kind === "manual" &&
					screen.returnTo === "playing" &&
					screen.page === lines.length - 1
						? appendSeedNotice(lines[screen.page] ?? [], runSeed)
						: (lines[screen.page] ?? [])
				}
				footer={footer}
			/>
		);
	}
	if (screen.kind === "catalog-cover") {
		return (
			<CatalogCover
				width={frame.width}
				height={frame.height}
				title={CATALOG_TITLE}
				sections={pages.catalogSections}
				cursor={screen.cursor}
				footer={CATALOG_COVER_FOOTER}
			/>
		);
	}
	if (screen.kind !== "catalog") {
		return undefined;
	}
	const page = pages.catalog[screen.page];
	return (
		<TextPage
			{...frame}
			title={
				page === undefined
					? CATALOG_TITLE
					: `${CATALOG_TITLE}: ${page.sectionTitle}`
			}
			pageLabel={
				page === undefined
					? undefined
					: formatPageLabel(page.sectionPage, page.sectionPageCount)
			}
			lines={page?.lines ?? []}
			footer={CATALOG_FOOTER}
		/>
	);
};
