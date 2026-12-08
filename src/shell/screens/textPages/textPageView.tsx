import type { ReactNode } from "react";
import type { TerminalProfile } from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import type { Screen } from "../screenTypes.ts";
import { BLANK_PAGE_LINE, type PageLine } from "./pagination.ts";
import { CatalogCover, TextPage } from "./textPage.tsx";
import type { TextPages } from "./textPages.ts";

// Which text page the current screen shows (screenView.tsx picks between
// this and the other screens): the manual's, the 図鑑's cover or page, or
// the license's — with each one's title and key hints.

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
	formatSeedNotice: (seed: number) => string,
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
	wording: Wording,
): ReactNode => {
	const {
		CATALOG_COVER_FOOTER,
		CATALOG_FOOTER,
		CATALOG_TITLE,
		formatCatalogPageTitle,
		LICENSE_FOOTER,
		LICENSE_TITLE,
		MANUAL_FOOTER,
		MANUAL_TITLE,
	} = wording.textPageText;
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
						? appendSeedNotice(
								lines[screen.page] ?? [],
								runSeed,
								wording.systemMessages.formatSeedNotice,
							)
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
				formatEntryCount={wording.textPageText.formatEntryCount}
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
					: formatCatalogPageTitle(page.sectionTitle)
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
