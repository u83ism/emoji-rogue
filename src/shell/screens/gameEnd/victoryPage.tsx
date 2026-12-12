import { Box, Text } from "ink";
import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import { calculateTextWidth } from "../textPages/pagination.ts";
import { formatCenteredRevealedText, type Reveal, toReveal } from "./reveal.ts";

// A win's first page (original Rogue's total_winner()): the congratulations,
// between two banners. The words come in from the top-left (reveal.ts), the
// banner's emoji with them; the sale list follows on salesPage.tsx.

const BANNER_GLYPHS = ["🧿", "💰"] as const;
const BANNER_CELLS = 16;

/** A row of tiles from column `left` of row `y`, each one in once the sweep reaches it. */
const buildBanner = (
	profile: TerminalProfile,
	left: number,
	y: number,
	reveal: Reveal,
): string =>
	Array.from({ length: BANNER_CELLS }, (_, index) =>
		reveal(left + index * 2, y)
			? formatGlyphForTerminal(
					BANNER_GLYPHS[index % BANNER_GLYPHS.length] ?? "",
					profile,
				)
			: "  ",
	).join("");

export const VictoryPage = ({
	terminalProfile,
	wording,
	revealProgress,
}: {
	readonly terminalProfile: TerminalProfile;
	readonly wording: Wording;
	readonly revealProgress: number;
}) => {
	const { VICTORY_HEADLINE, VICTORY_LINES } = wording.gameEndText;
	const width = Math.max(
		BANNER_CELLS * 2,
		...[VICTORY_HEADLINE, ...VICTORY_LINES].map(calculateTextWidth),
	);
	/* banner, blank, headline, blank, the lines, blank, banner */
	const lastRow = VICTORY_LINES.length + 5;
	const reveal = toReveal(revealProgress, { width, height: lastRow + 1 });
	const bannerLeft = (width - BANNER_CELLS * 2) / 2;
	return (
		<Box flexDirection="column" alignItems="center">
			<Text>{buildBanner(terminalProfile, bannerLeft, 0, reveal)}</Text>
			<Box marginY={1}>
				<Text bold color="yellow">
					{formatCenteredRevealedText(VICTORY_HEADLINE, width, 2, reveal)}
				</Text>
			</Box>
			{VICTORY_LINES.map((line, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: fixed lines, never reordered
				<Text key={index}>
					{formatCenteredRevealedText(line, width, index + 4, reveal) || " "}
				</Text>
			))}
			<Box marginTop={1}>
				<Text>{buildBanner(terminalProfile, bannerLeft, lastRow, reveal)}</Text>
			</Box>
		</Box>
	);
};
