import { Box, Text } from "ink";
import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../renderer/index.js";
import type { PageLine } from "./pagination.js";

// The frame shared by the 操作方法 and 図鑑 screens: a title row, the
// page's pre-wrapped lines (pagination.ts), and a key-hint footer, pinned
// to the map's footprint like the inventory overlay so the screen never
// grows or shifts. Lines are truncated rather than re-wrapped by Ink —
// pagination.ts already wrapped them and counted the rows.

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
