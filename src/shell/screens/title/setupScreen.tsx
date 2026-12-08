import { Box, Text } from "ink";
import type { Wording } from "../../i18n/wording.ts";
import { PLAYER_NAME_MAX_COLUMNS, type SetupField } from "./setupSteps.ts";

// 冒険の準備 (はじめから → here): the name and the seed, one field marked
// as the one being typed into. The keys live in setupSteps.ts.

const CURSOR_MARK = "▶ ";
const NO_CURSOR = "  ";

export interface SetupScreenProps {
	readonly width: number;
	readonly height: number;
	readonly nameText: string;
	readonly seedText: string;
	readonly field: SetupField;
	readonly showsSeedError: boolean;
	readonly wording: Wording;
}

const InputLine = ({
	label,
	text,
	selected,
}: {
	readonly label: string;
	readonly text: string;
	readonly selected: boolean;
}) => (
	<Text bold={selected}>
		{selected ? CURSOR_MARK : NO_CURSOR}
		{label}
		<Text underline>{text === "" ? " " : text}</Text>
	</Text>
);

export const SetupScreen = ({
	nameText,
	seedText,
	field,
	showsSeedError,
	width,
	height,
	wording,
}: SetupScreenProps) => {
	const {
		formatNameHint,
		NAME_LABEL,
		SEED_ERROR,
		SEED_HINT,
		SEED_LABEL,
		SETUP_HINT,
		SETUP_TITLE,
	} = wording.titleText;
	const nameHint = formatNameHint(PLAYER_NAME_MAX_COLUMNS / 2);
	return (
		<Box height={height} width={width} flexDirection="column" paddingLeft={4}>
			<Box marginTop={3}>
				<Text bold color="cyan">
					{SETUP_TITLE}
				</Text>
			</Box>
			<Box marginTop={2} flexDirection="column">
				<InputLine
					label={NAME_LABEL}
					text={nameText}
					selected={field === "name"}
				/>
				<Text dimColor>{`${NO_CURSOR}${nameHint}`}</Text>
			</Box>
			<Box marginTop={1} flexDirection="column">
				<InputLine
					label={SEED_LABEL}
					text={seedText}
					selected={field === "seed"}
				/>
				<Text dimColor>{`${NO_CURSOR}${SEED_HINT}`}</Text>
				{showsSeedError && (
					<Text color="yellow">{`${NO_CURSOR}${SEED_ERROR}`}</Text>
				)}
			</Box>
			<Box marginTop={2}>
				<Text dimColor>{SETUP_HINT}</Text>
			</Box>
		</Box>
	);
};
