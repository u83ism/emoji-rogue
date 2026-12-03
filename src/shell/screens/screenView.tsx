import { Text } from "ink";
import type { ReactNode } from "react";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../game/initialState.js";
import type { TerminalProfile } from "../../renderer/index.js";
import type { Session } from "../session.js";
import {
	FULL_WIDTH_INPUT_WARNING,
	GAME_SAVED_MESSAGE,
	QUIT_CONFIRM_PROMPT,
	RUN_ENDED_PROMPT,
	resolveStairsHint,
} from "../systemMessages.js";
import { type GameNotice, GameView, type InventoryView } from "./gameView.js";
import { CATALOG_KEY, MANUAL_KEY } from "./screen.js";
import type { Screen } from "./screenTypes.js";
import { SetupScreen } from "./setupScreen.js";
import { CatalogCover, TextPage } from "./textPages/textPage.js";
import type { TextPages } from "./textPages/textPages.js";
import { TitleScreen } from "./titleScreen.js";

// Picks what to draw for the current screen. The title and text screens
// take the map's footprint (160 × 24); the manual and 図鑑 opened mid-run
// are drawn in the map's place like the inventory overlay, so the status
// bar and log lines stay where they are.

const MAP_WIDTH = DUNGEON_WIDTH;
const MAP_HEIGHT = DUNGEON_HEIGHT;
const PAGE_WIDTH = MAP_WIDTH * 2;

const MANUAL_TITLE = "操作方法";
const CATALOG_TITLE = "図鑑";
const LICENSE_TITLE = "ライセンス";
const MANUAL_FOOTER = `←→(h l)でページ / Escか${MANUAL_KEY}で閉じる`;
const LICENSE_FOOTER = "←→(h l)でページ / Escで閉じる";
const CATALOG_FOOTER = `←→(h l)でページ / ↑↓(j k)で種類 / Escで表紙 / ${CATALOG_KEY}で閉じる`;
const CATALOG_COVER_FOOTER = `↑↓(j k)で選んで Enter / Escか${CATALOG_KEY}で閉じる`;

export interface ScreenViewProps {
	readonly screen: Screen;
	readonly session: Session | undefined;
	readonly inventory: InventoryView;
	readonly hasSave: boolean;
	readonly titleNotice: string | undefined;
	readonly showFullWidthWarning: boolean;
	readonly pages: TextPages;
	readonly terminalProfile: TerminalProfile;
}

const formatPageLabel = (index: number, count: number): string | undefined =>
	count > 1 ? `${index + 1}/${count}` : undefined;

const collectNotices = (
	screen: Screen,
	session: Session,
	showFullWidthWarning: boolean,
): readonly GameNotice[] => {
	const stairsHint = resolveStairsHint(session.state);
	return [
		...(stairsHint === undefined
			? []
			: [{ text: stairsHint, color: "cyan" as const }]),
		...(showFullWidthWarning
			? [{ text: FULL_WIDTH_INPUT_WARNING, color: "yellow" as const }]
			: []),
		...(session.state.status === "suspended"
			? [{ text: GAME_SAVED_MESSAGE, color: "cyan" as const }]
			: []),
		...(screen.kind === "confirming-quit"
			? [{ text: QUIT_CONFIRM_PROMPT, color: "yellow" as const }]
			: []),
		...(screen.kind === "run-ended"
			? [{ text: RUN_ENDED_PROMPT, color: "cyan" as const }]
			: []),
	];
};

/** The manual's, 図鑑's or license's current page — undefined on every other screen. */
const renderTextPage = (
	screen: Screen,
	pages: TextPages,
	terminalProfile: TerminalProfile,
): ReactNode => {
	const frame = { width: PAGE_WIDTH, height: MAP_HEIGHT, terminalProfile };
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
				lines={lines[screen.page] ?? []}
				footer={footer}
			/>
		);
	}
	if (screen.kind === "catalog-cover") {
		return (
			<CatalogCover
				width={PAGE_WIDTH}
				height={MAP_HEIGHT}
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

export const ScreenView = ({
	screen,
	session,
	inventory,
	hasSave,
	titleNotice,
	showFullWidthWarning,
	pages,
	terminalProfile,
}: ScreenViewProps) => {
	const textPage = renderTextPage(screen, pages, terminalProfile);
	const renderRun = (mapOverlay: ReactNode) =>
		/* a run is always set up before a run screen is entered */
		session === undefined ? (
			<Text> </Text>
		) : (
			<GameView
				state={session.state}
				inventory={inventory}
				notices={collectNotices(screen, session, showFullWidthWarning)}
				mapOverlay={mapOverlay}
				mapWidth={MAP_WIDTH}
				mapHeight={MAP_HEIGHT}
				terminalProfile={terminalProfile}
			/>
		);
	switch (screen.kind) {
		case "title":
			return (
				<TitleScreen
					width={PAGE_WIDTH}
					terminalProfile={terminalProfile}
					cursor={screen.cursor}
					hasSave={hasSave}
					notice={titleNotice}
				/>
			);
		case "setup":
			return (
				<SetupScreen
					width={PAGE_WIDTH}
					height={MAP_HEIGHT}
					nameText={screen.nameText}
					seedText={screen.seedText}
					field={screen.field}
					showsSeedError={screen.showsSeedError}
				/>
			);
		case "manual":
		case "catalog-cover":
		case "catalog":
			return screen.returnTo === "playing" ? renderRun(textPage) : textPage;
		case "license":
			return textPage;
		case "playing":
		case "confirming-quit":
		case "run-ended":
			return renderRun(undefined);
	}
};
