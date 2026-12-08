import { Box, Text } from "ink";
import { LANGUAGE_AUTONYMS, LANGUAGES } from "../../i18n/language.ts";
import type { Wording } from "../../i18n/wording.ts";
import { TITLE_MENU_GLYPHS } from "./titleMenuGlyphs.ts";

// The language screen (the title's 言語(Language)): every language by its
// own name, in the title menu's look, and the note that the languages other
// than Japanese were translated with Claude (本人, 2026-12-05).

const LIST_BOX_WIDTH = 24;
const BORDER_COLOR = "#78644a";
const IDLE_ITEM_COLOR = "#8c8ca0";
const SELECTED_ITEM_COLOR = "#b4b4ff";

export interface LanguageScreenProps {
	readonly width: number;
	readonly height: number;
	readonly cursor: number;
	readonly wording: Wording;
}

export const LanguageScreen = ({
	width,
	height,
	cursor,
	wording,
}: LanguageScreenProps) => {
	const { LANGUAGE_TITLE, LANGUAGE_HINT, TRANSLATION_NOTICE } =
		wording.titleText;
	return (
		<Box height={height} width={width} flexDirection="column">
			<Text bold color="cyan">
				{`${TITLE_MENU_GLYPHS.language} ${LANGUAGE_TITLE}`}
			</Text>
			<Box
				flexGrow={1}
				flexDirection="column"
				alignItems="center"
				justifyContent="center"
			>
				<Box
					width={LIST_BOX_WIDTH}
					flexDirection="column"
					borderStyle="round"
					borderColor={BORDER_COLOR}
					paddingLeft={3}
				>
					{LANGUAGES.map((language, index) =>
						index === cursor ? (
							<Text key={language} bold color={SELECTED_ITEM_COLOR}>
								{`» ${LANGUAGE_AUTONYMS[language]} «`}
							</Text>
						) : (
							<Text key={language} color={IDLE_ITEM_COLOR}>
								{`  ${LANGUAGE_AUTONYMS[language]}`}
							</Text>
						),
					)}
				</Box>
				<Box marginTop={1}>
					<Text>{TRANSLATION_NOTICE}</Text>
				</Box>
			</Box>
			<Text dimColor>{LANGUAGE_HINT}</Text>
		</Box>
	);
};
