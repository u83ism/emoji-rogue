import type { DeathCause, EnemyKind } from "../../../game/events.ts";
import type { RankingEntry } from "../../ranking/ranking.ts";
import { ENEMY_NAMES, formatWithArticle } from "./gameNames.ts";

// The words of a run's end in English: how it ended (original Rogue's
// killname() and score()'s reason[]), the tombstone (rip.c), the win's
// pages (total_winner()), the quit notice and the ranking.

/** What killed the player when it was not a monster (killname()'s causes). */
const NON_ENEMY_KILLERS: Readonly<
	Record<Exclude<DeathCause, EnemyKind>, string>
> = {
	hunger: "starvation",
	trap: "a trap",
	hypothermia: "hypothermia",
	bolt: "a bolt",
};

const isNonEnemyDeathCause = (
	by: DeathCause,
): by is Exclude<DeathCause, EnemyKind> => Object.hasOwn(NON_ENEMY_KILLERS, by);

/** e.g. "killed by a troll", "killed by starvation" — undefined (an unknown cause) is just "killed". */
export const formatDeathPhrase = (by: DeathCause | undefined): string => {
	if (by === undefined) {
		return "killed";
	}
	return `killed by ${
		isNonEnemyDeathCause(by)
			? NON_ENEMY_KILLERS[by]
			: formatWithArticle(ENEMY_NAMES[by])
	}`;
};

/** score()'s line after the name: "killed by a troll on level 12", "quit on level 3", "A total winner". */
export const formatRunEnd = (entry: RankingEntry): string => {
	switch (entry.outcome) {
		case "killed":
			return `${formatDeathPhrase(entry.deathCause)} on level ${entry.floor}`;
		case "killed-with-amulet":
			return `${formatDeathPhrase(entry.deathCause)} on level ${entry.floor} with the Amulet`;
		case "quit":
			return `quit on level ${entry.floor}`;
		case "won":
			return `A total winner (deepest level ${entry.floor})`;
	}
};

/** A sum of gold, as the tombstone writes it (rip.c's "%d Au"). */
export const formatGold = (gold: number): string => `${gold} Au`;

/** The tombstone's first words (rip.c). */
export const TOMBSTONE_HEADLINE = "REST IN PEACE";

export const NEXT_PAGE_FOOTER = "Press any key to go on";
export const TO_RANKING_FOOTER = "Press any key for the ranking";

/** The page a quit run ends on, in place of the tombstone (quit()'s "quit with %d gold"). */
export const formatQuitNotice = (entry: RankingEntry): readonly string[] => [
	`${entry.playerName} quit on level ${entry.floor}`,
	`with ${entry.score} gold`,
];

export const VICTORY_HEADLINE = "You made it!";
export const VICTORY_LINES: readonly string[] = [
	"Congratulations, you have made it to the light of day!",
	"",
	"You have joined the elite ranks of those who have escaped the Dungeons of Doom alive.",
	"You journey home and sell all your loot at a great profit and are admitted to the Fighters' Guild.",
];
export const SALES_TITLE = "Worth  Item";
export const AMULET_NAME = "The Amulet of Yendor";
export const PURSE_LABEL = "Gold Pieces";
export const formatSalesTotal = (score: number): string =>
	`Total ${score} gold`;

export const RANKING_TITLE = "Top Ten Rogueists";
export const EMPTY_RANKING = "No one has finished an adventure yet";
export const RANKING_FOOTER = "Press any key to go back to the title";

/** The ranking's column headings, in rankingText.ts's column order. */
export const RANKING_HEADINGS = {
	rank: "#",
	score: "Score",
	name: "Name",
	runEnd: "How it ended",
} as const;
