import { Box, Text } from "ink";
import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../../renderer/index.ts";
import { calculateTextWidth, type PageLine } from "./pagination.ts";
import type { CatalogSectionSummary } from "./textPages.ts";

// The frame shared by the 操作方法, 図鑑 and ライセンス screens: a title
// row, the page's pre-wrapped lines (pagination.ts), and a key-hint
// footer, pinned to the map's footprint like the inventory overlay so the
// screen never grows or shifts. Lines are truncated rather than re-wrapped
// by Ink — pagination.ts already wrapped them and counted the rows. The
// 図鑑's cover uses the same frame, with a menu of its sections in the
// middle in the title screen's look.

export interface TextPageProps {
	readonly title: string;
	/** e.g. "2/3" — omitted when there is only one page. */
	readonly pageLabel: string | undefined;
	readonly lines: readonly PageLine[];
	readonly footer: string;
	readonly width: number;
	readonly height: number;
	readonly terminalProfile: TerminalProfile;
}

const LINE_STYLE: Readonly<
	Record<
		PageLine["tone"],
		{ readonly bold?: boolean; readonly dimColor?: boolean }
	>
> = {
	heading: { bold: true },
	body: {},
	note: { dimColor: true },
};

export const TextPage = ({
	title,
	pageLabel,
	lines,
	footer,
	width,
	height,
	terminalProfile,
}: TextPageProps) => (
	<Box height={height} width={width} flexDirection="column">
		<Text bold color="cyan">
			{pageLabel === undefined ? title : `${title} (${pageLabel})`}
		</Text>
		<Box flexDirection="column" flexGrow={1}>
			{lines.map((line, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: a page's lines are fixed text, never reordered
				<Text key={index} wrap="truncate-end" {...LINE_STYLE[line.tone]}>
					{line.glyph === undefined
						? line.text || " "
						: `${formatGlyphForTerminal(line.glyph, terminalProfile)} ${line.text}`}
				</Text>
			))}
		</Box>
		<Text dimColor>{footer}</Text>
	</Box>
);

export interface CatalogCoverProps {
	readonly title: string;
	readonly sections: readonly CatalogSectionSummary[];
	readonly cursor: number;
	readonly footer: string;
	readonly width: number;
	readonly height: number;
	/** A section's entry count as its line shows it (e.g. "26種"). */
	readonly formatEntryCount: (count: number) => string;
}

const COVER_BORDER_COLOR = "#78644a";
const COVER_IDLE_COLOR = "#8c8ca0";
const COVER_SELECTED_COLOR = "#b4b4ff";

/** e.g. "敵        26種" — the counts lined up past the longest name. */
const formatSectionLine = (
	{ title, entryCount }: CatalogSectionSummary,
	nameWidth: number,
	formatEntryCount: (count: number) => string,
): string =>
	`${title}${" ".repeat(nameWidth - calculateTextWidth(title) + 2)}${formatEntryCount(entryCount)}`;

export const CatalogCover = ({
	title,
	sections,
	cursor,
	footer,
	width,
	height,
	formatEntryCount,
}: CatalogCoverProps) => {
	const nameWidth = Math.max(
		...sections.map((section) => calculateTextWidth(section.title)),
	);
	return (
		<Box height={height} width={width} flexDirection="column">
			<Text bold color="cyan">
				{title}
			</Text>
			<Box flexGrow={1} alignItems="center" justifyContent="center">
				<Box
					flexDirection="column"
					borderStyle="round"
					borderColor={COVER_BORDER_COLOR}
					paddingX={2}
				>
					{sections.map((section, index) =>
						index === cursor ? (
							<Text key={section.title} bold color={COVER_SELECTED_COLOR}>
								{`» ${formatSectionLine(section, nameWidth, formatEntryCount)} «`}
							</Text>
						) : (
							<Text key={section.title} color={COVER_IDLE_COLOR}>
								{`  ${formatSectionLine(section, nameWidth, formatEntryCount)}  `}
							</Text>
						),
					)}
				</Box>
			</Box>
			<Text dimColor>{footer}</Text>
		</Box>
	);
};
