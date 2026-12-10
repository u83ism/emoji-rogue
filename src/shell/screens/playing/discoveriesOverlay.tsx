import { Box, Text } from "ink";
import { DUNGEON_HEIGHT, DUNGEON_WIDTH } from "../../../game/initialState.ts";
import {
	DISCOVERY_FAMILIES,
	type DiscoveryFamily,
	findShownNickname,
	listDiscoveredKinds,
} from "../../../game/items/nicknames.ts";
import type { GameState } from "../../../game/state.ts";
import type { Wording } from "../../i18n/wording.ts";

/** Each family's share of the width: a scroll goes by its title, often three or four words, so its column is the widest. */
const COLUMN_WIDTHS: Readonly<Record<DiscoveryFamily, string>> = {
	potion: "20%",
	scroll: "40%",
	ring: "20%",
	wand: "20%",
};

/**
 * What the run has found out (screenTypes.ts's DISCOVERIES_KEY, original
 * Rogue's `D` with `*`): potions, scrolls, rings and wands side by side, each
 * column the kinds identified, by their real name, then the ones still
 * unknown that were given a nickname, by their look and that nickname
 * (items/nicknames.ts's listDiscoveredKinds). Drawn in the map's place, as
 * the log is; nothing of the run changes while it is open.
 */
export const DiscoveriesOverlay = ({
	state,
	wording,
}: {
	readonly state: GameState;
	readonly wording: Wording;
}) => {
	const { systemMessages, gameNames, inventoryText } = wording;
	return (
		/* the map's exact footprint, so the status bar and log lines never shift */
		<Box
			height={DUNGEON_HEIGHT}
			width={DUNGEON_WIDTH * 2}
			flexDirection="column"
			borderStyle="round"
		>
			<Text>{systemMessages.DISCOVERIES_TITLE}</Text>
			<Box flexDirection="row">
				{DISCOVERY_FAMILIES.map((family) => {
					const kinds = listDiscoveredKinds(state, family);
					return (
						<Box
							key={family}
							flexDirection="column"
							width={COLUMN_WIDTHS[family]}
						>
							<Text bold>{systemMessages.DISCOVERY_FAMILY_NAMES[family]}</Text>
							{kinds.length === 0 ? (
								<Text dimColor>{systemMessages.DISCOVERIES_NONE_MESSAGE}</Text>
							) : (
								kinds.map((kind) => (
									<Text key={kind}>
										{inventoryText.formatNicknamedName(
											gameNames.formatItemDisplayName(
												kind,
												state.identifiedItemKinds,
												undefined,
												state.appearances,
											),
											findShownNickname(
												kind,
												state.identifiedItemKinds,
												state.itemNicknames,
											),
										)}
									</Text>
								))
							)}
						</Box>
					);
				})}
			</Box>
		</Box>
	);
};
