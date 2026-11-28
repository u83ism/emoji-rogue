import { Box, Text } from "ink";
import { PLAYER_CELL } from "../../game/glyphs.js";
import {
	formatGlyphForTerminal,
	type TerminalProfile,
} from "../../renderer/index.js";
import { listTitleMenu, type TitleMenuItem } from "./titleSteps.js";

// The title and the 冒険の準備 screen it leads to (はじめから → seed entry).
// Original Rogue has no title screen — it prints one greeting line and
// digs the dungeon — so this is the modernized UI's own (docs/tasks/game.md).

const GAME_TITLE = "絵文字ローグ";
const GAME_SUBTITLE = "Rogue 5.4 を絵文字で";

const TITLE_MENU_LABELS: Readonly<Record<TitleMenuItem, string>> = {
	new: "はじめから",
	continue: "つづきから",
	manual: "操作方法",
	catalog: "図鑑",
	exit: "やめる",
};

const TITLE_HINT = "↑↓(j k)で選んで Enter";
const SETUP_TITLE = "冒険の準備";
const SEED_LABEL = "シード: ";
const SEED_HINT = "数字を入力(空欄ならランダム)";
const SEED_ERROR = "シードは1以上の数にしてください";
const SETUP_HINT = "Enterで出発 / Escで戻る";

interface FrameProps {
	readonly width: number;
	readonly height: number;
}

export interface TitleScreenProps extends FrameProps {
	readonly cursor: number;
	readonly hasSave: boolean;
	/** A system notice under the menu (e.g. an unreadable save), if any. */
	readonly notice: string | undefined;
	readonly terminalProfile: TerminalProfile;
}

export const TitleScreen = ({
	cursor,
	hasSave,
	notice,
	width,
	height,
	terminalProfile,
}: TitleScreenProps) => (
	<Box height={height} width={width} flexDirection="column" paddingLeft={4}>
		<Box marginTop={3} flexDirection="column">
			<Text bold color="cyan">
				{formatGlyphForTerminal(PLAYER_CELL.glyph, terminalProfile)}{" "}
				{GAME_TITLE}
			</Text>
			<Text dimColor>{GAME_SUBTITLE}</Text>
		</Box>
		<Box marginTop={2} flexDirection="column">
			{listTitleMenu(hasSave).map((item, index) => (
				<Text key={item} bold={index === cursor}>
					{index === cursor ? "▶ " : "  "}
					{TITLE_MENU_LABELS[item]}
				</Text>
			))}
		</Box>
		<Box marginTop={2} flexDirection="column">
			<Text dimColor>{TITLE_HINT}</Text>
			{notice !== undefined && <Text color="yellow">{notice}</Text>}
		</Box>
	</Box>
);

export interface SetupScreenProps extends FrameProps {
	readonly seedText: string;
	readonly showsSeedError: boolean;
}

export const SetupScreen = ({
	seedText,
	showsSeedError,
	width,
	height,
}: SetupScreenProps) => (
	<Box height={height} width={width} flexDirection="column" paddingLeft={4}>
		<Box marginTop={3}>
			<Text bold color="cyan">
				{SETUP_TITLE}
			</Text>
		</Box>
		<Box marginTop={2} flexDirection="column">
			<Text>
				{SEED_LABEL}
				<Text underline>{seedText === "" ? " " : seedText}</Text>
			</Text>
			<Text dimColor>{SEED_HINT}</Text>
			{showsSeedError && <Text color="yellow">{SEED_ERROR}</Text>}
		</Box>
		<Box marginTop={2}>
			<Text dimColor>{SETUP_HINT}</Text>
		</Box>
	</Box>
);
