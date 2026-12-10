import { Box, Text } from "ink";
import { useEffect, useState } from "react";
import type { TerminalProfile } from "../../../renderer/index.ts";
import type { Wording } from "../../i18n/wording.ts";
import {
	buildTitleLogoRows,
	TITLE_LOGO_CELL_COUNT,
	TITLE_LOGO_COLUMNS,
} from "./titleLogo.ts";
import { TitleMenu } from "./titleMenu.tsx";
import { listTitleMenu } from "./titleSteps.ts";

// The title (setupScreen.tsx has 冒険の準備, which はじめから leads to).
// Original Rogue has no title screen — it prints one greeting line and
// digs the dungeon — so this is the modernized UI's own (docs/tasks/game.md).
// The animation (the logo laid tile by tile, the selection's pulse) is pure
// display: its clock lives here, never in the screen state or GameState.

const FRAME_MILLISECONDS = 80;
const CELLS_PER_FRAME = 4;
/** The menu's widest line, about: » 🌐 言語(Language) « */
const MENU_WIDTH = 22;

export interface TitleScreenProps {
	readonly width: number;
	readonly cursor: number;
	readonly hasSave: boolean;
	readonly hasReplay: boolean;
	/** A system notice under the menu (e.g. an unreadable save), if any. */
	readonly notice: string | undefined;
	readonly terminalProfile: TerminalProfile;
	readonly wording: Wording;
}

/** Frames since the title appeared, ticking while it is on screen. */
const useFrameCount = (): number => {
	const [frameCount, setFrameCount] = useState(0);
	useEffect(() => {
		const timer = setInterval(
			() => setFrameCount((count) => count + 1),
			FRAME_MILLISECONDS,
		);
		return () => clearInterval(timer);
	}, []);
	return frameCount;
};

/**
 * Once the player moves the cursor, the logo stops building and shows whole —
 * from the very frame the cursor moves in, so it is worked out while
 * rendering, not in an effect a frame later. It stays whole if the cursor
 * comes back.
 */
const useSkippedOnInput = (cursor: number): boolean => {
	const [initialCursor] = useState(cursor);
	const [skipped, setSkipped] = useState(false);
	const moved = cursor !== initialCursor;
	if (moved && !skipped) {
		setSkipped(true);
	}
	return skipped || moved;
};

/** The selected item's brightness, rising and falling with time. */
const toPulseColor = (frameCount: number): string => {
	const level = Math.round(180 + 75 * Math.sin(frameCount / 3))
		.toString(16)
		.padStart(2, "0");
	return `#${level}${level}ff`;
};

const centerPadding = (width: number, contentWidth: number): number =>
	Math.max(0, Math.floor((width - contentWidth) / 2));

export const TitleScreen = ({
	cursor,
	hasSave,
	hasReplay,
	notice,
	width,
	terminalProfile,
	wording,
}: TitleScreenProps) => {
	const { TITLE_HINT } = wording.titleText;
	const frameCount = useFrameCount();
	const skipped = useSkippedOnInput(cursor);
	const shownCells = skipped
		? TITLE_LOGO_CELL_COUNT
		: Math.min(TITLE_LOGO_CELL_COUNT, frameCount * CELLS_PER_FRAME);
	const logoRows = buildTitleLogoRows(shownCells, terminalProfile);
	return (
		<Box width={width} flexDirection="column">
			<Box
				marginTop={1}
				flexDirection="column"
				paddingLeft={centerPadding(width, TITLE_LOGO_COLUMNS)}
			>
				{logoRows.map((row, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: the logo's rows are fixed and never reordered
					<Text key={index}>{row}</Text>
				))}
			</Box>
			<Box
				marginTop={1}
				marginLeft={centerPadding(width, MENU_WIDTH)}
				width={MENU_WIDTH}
			>
				<TitleMenu
					items={listTitleMenu(hasSave, hasReplay)}
					cursor={cursor}
					selectedColor={toPulseColor(frameCount)}
					terminalProfile={terminalProfile}
					wording={wording}
				/>
			</Box>
			<Box
				marginTop={1}
				flexDirection="column"
				paddingLeft={centerPadding(width, 22)}
			>
				<Text dimColor>{TITLE_HINT}</Text>
				{notice !== undefined && <Text color="yellow">{notice}</Text>}
			</Box>
		</Box>
	);
};
