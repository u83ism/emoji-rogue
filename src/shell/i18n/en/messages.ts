// The run's score summary and the floor's name shown on arriving — not
// events, so not in eventMessages.ts.

/** The floor's name in the frame shown on arriving (floorArrivalView.tsx): "LEVEL 5", spaced out like the Japanese. */
export const formatFloorArrivalName = (floor: number): string =>
	[..."LEVEL", " ", ...String(floor)].join(" ");

/** The one-line run summary shown once the game ends — see calculateScore in game/score.ts. */
export const formatScoreSummary = (
	score: number,
	floor: number,
	playerLevel: number,
	goldCollected: number,
	hasAmulet: boolean,
): string =>
	`Score: ${score} (level ${playerLevel}, dungeon level ${floor}, ${goldCollected} gold, ${
		hasAmulet ? "with the Amulet" : "without the Amulet"
	})`;
