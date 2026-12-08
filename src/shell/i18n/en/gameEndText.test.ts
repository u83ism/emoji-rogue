import { describe, expect, it } from "vitest";
import type { RankingEntry } from "../../ranking/ranking.ts";
import {
	formatDeathPhrase,
	formatGold,
	formatQuitNotice,
	formatRunEnd,
} from "./gameEndText.ts";

const ENTRY: RankingEntry = {
	score: 1234,
	playerName: "Rogue",
	outcome: "killed",
	floor: 12,
	deathCause: "troll",
	endedAt: 1,
};

describe("formatRunEnd", () => {
	it("words each of the four ways a run ends, as score() does", () => {
		expect(formatRunEnd(ENTRY)).toBe("killed by a troll on level 12");
		expect(formatRunEnd({ ...ENTRY, outcome: "killed-with-amulet" })).toBe(
			"killed by a troll on level 12 with the Amulet",
		);
		expect(formatRunEnd({ ...ENTRY, outcome: "quit", floor: 3 })).toBe(
			"quit on level 3",
		);
		expect(formatRunEnd({ ...ENTRY, outcome: "won", floor: 26 })).toBe(
			"A total winner (deepest level 26)",
		);
	});
});

describe("formatDeathPhrase", () => {
	it("words the causes that are not monsters", () => {
		expect(formatDeathPhrase("hunger")).toBe("killed by starvation");
		expect(formatDeathPhrase(undefined)).toBe("killed");
	});
});

describe("gold and the quit notice", () => {
	it("writes gold as the tombstone does, and who quit where", () => {
		expect(formatGold(120)).toBe("120 Au");
		expect(formatQuitNotice({ ...ENTRY, outcome: "quit", floor: 3 })).toEqual([
			"Rogue quit on level 3",
			"with 1234 gold",
		]);
	});
});
