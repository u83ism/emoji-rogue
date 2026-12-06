// Event-to-text formatting lives in eventMessages.ts (split out at milestone
// 98 once this file passed the 200-line structure-lint limit) — this file
// keeps the run's score summary and the floor's name shown on arriving,
// which are not events.

const FULL_WIDTH_DIGITS = "０１２３４５６７８９";

/** The floor's name in the frame shown on arriving (floorArrivalView.tsx): 「地 下 ５ 階」, the digits full-width to sit the same size as the kanji. */
export const formatFloorArrivalName = (floor: number): string =>
	[
		"地",
		"下",
		...[...String(floor)].map(
			(digit) => FULL_WIDTH_DIGITS[Number(digit)] ?? digit,
		),
		"階",
	].join(" ");

/** The one-line run summary shown once the game ends — see calculateScore in game/score.ts. */
export const formatScoreSummary = (
	score: number,
	floor: number,
	playerLevel: number,
	goldCollected: number,
	hasAmulet: boolean,
): string =>
	`スコア: ${score}(Lv.${playerLevel}, B${floor}F, 所持金${goldCollected}, ${
		hasAmulet ? "護符あり" : "護符なし"
	})`;
