// The run's score summary and the floor's name shown on arriving — not
// events, so not in eventMessages.ts.

const FULL_WIDTH_DIGITS = "０１２３４５６７８９";

/** The floor's name in the frame shown on arriving: 「地 下 ５ 層」, the digits full-width to sit the same size as the characters. */
export const formatFloorArrivalName = (floor: number): string =>
	[
		"地",
		"下",
		...[...String(floor)].map(
			(digit) => FULL_WIDTH_DIGITS[Number(digit)] ?? digit,
		),
		"層",
	].join(" ");

/** The one-line run summary shown once the game ends — see calculateScore in game/score.ts. */
export const formatScoreSummary = (
	score: number,
	floor: number,
	playerLevel: number,
	goldCollected: number,
	hasAmulet: boolean,
): string =>
	`分數：${score}（Lv.${playerLevel}，地下${floor}層，所持金${goldCollected}，${
		hasAmulet ? "持有護符" : "未持有護符"
	}）`;
