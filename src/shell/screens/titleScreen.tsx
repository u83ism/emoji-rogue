import { Box, Text } from "ink";
import { useEffect, useState } from "react";
import type { TerminalProfile } from "../../renderer/index.ts";
import {
	buildTitleLogoRows,
	TITLE_LOGO_CELL_COUNT,
	TITLE_LOGO_COLUMNS,
} from "./titleLogo.ts";
import { listTitleMenu, type TitleMenuItem } from "./titleSteps.ts";

// The title (setupScreen.tsx has 冒険の準備, which はじめから leads to).
// Original Rogue has no title screen — it prints one greeting line and
// digs the dungeon — so this is the modernized UI's own (docs/tasks/game.md).
// The animation (the logo laid tile by tile, the selection's pulse) is pure
// display: its clock lives here, never in the screen state or GameState.

const TITLE_MENU_LABELS: Readonly<Record<TitleMenuItem, string>> = {
	new: "はじめから",
	continue: "つづきから",
	manual: "操作方法",
	catalog: "図鑑",
	ranking: "ランキング",
	replay: "リプレイ",
	license: "ライセンス",
	exit: "やめる",
};

const TITLE_HINT = "↑↓(j k)で選んで Enter";

const FRAME_MILLISECONDS = 80;
const CELLS_PER_FRAME = 4;
const MENU_BOX_WIDTH = 24;
const BORDER_COLOR = "#78644a";
const IDLE_ITEM_COLOR = "#8c8ca0";

export interface TitleScreenProps {
	readonly width: number;
	readonly cursor: number;
	readonly hasSave: boolean;
	readonly hasReplay: boolean;
	/** A system notice under the menu (e.g. an unreadable save), if any. */
	readonly notice: string | undefined;
	readonly terminalProfile: TerminalProfile;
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

/** Once the player moves the cursor, the logo stops building and shows whole. */
const useSkippedOnInput = (cursor: number): boolean => {
	const [initialCursor] = useState(cursor);
	const [skipped, setSkipped] = useState(false);
	useEffect(() => {
		if (cursor !== initialCursor) {
			setSkipped(true);
		}
	}, [cursor, initialCursor]);
	return skipped;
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
}: TitleScreenProps) => {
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
				marginLeft={centerPadding(width, MENU_BOX_WIDTH)}
				width={MENU_BOX_WIDTH}
				flexDirection="column"
				borderStyle="round"
				borderColor={BORDER_COLOR}
				paddingLeft={3}
			>
				{listTitleMenu(hasSave, hasReplay).map((item, index) =>
					index === cursor ? (
						<Text key={item} bold color={toPulseColor(frameCount)}>
							{`» ${TITLE_MENU_LABELS[item]} «`}
						</Text>
					) : (
						<Text key={item} color={IDLE_ITEM_COLOR}>
							{`  ${TITLE_MENU_LABELS[item]}`}
						</Text>
					),
				)}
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
