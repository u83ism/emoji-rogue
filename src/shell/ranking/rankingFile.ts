import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import type { RankingEntry } from "./ranking.ts";
import { buildRankingContent, parseRankingContent } from "./rankingFormat.ts";

// The CLI's files for the ranking and the name it is kept under, beside the
// save in ~/.emoji-rogue/. The browser keeps the same in localStorage
// (web/browserPlatform.ts). The path parameters exist for tests.

const RANKING_FILE_PATH = join(homedir(), ".emoji-rogue", "ranking.json");
const PLAYER_NAME_FILE_PATH = join(
	homedir(),
	".emoji-rogue",
	"player-name.txt",
);

/** The name typed last time, offered again on 冒険の準備 — undefined on a first run. */
export const loadPlayerName = (
	filePath: string = PLAYER_NAME_FILE_PATH,
): string | undefined => {
	try {
		const name = readFileSync(filePath, "utf8").trim();
		return name === "" ? undefined : name;
	} catch {
		return undefined; /* no file yet — the normal first-run case */
	}
};

export const savePlayerName = (
	name: string,
	filePath: string = PLAYER_NAME_FILE_PATH,
): void => {
	mkdirSync(dirname(filePath), { recursive: true });
	writeFileSync(filePath, name, "utf8");
};

/**
 * The ranking, best first — empty before the first finished run. An
 * unreadable file counts as empty too; the next finished run writes a
 * fresh one over it.
 */
export const loadRanking = (
	filePath: string = RANKING_FILE_PATH,
): readonly RankingEntry[] => {
	let content: string;
	try {
		content = readFileSync(filePath, "utf8");
	} catch {
		return [];
	}
	const parsed = parseRankingContent(content);
	return parsed.ok ? parsed.value : [];
};

export const saveRanking = (
	ranking: readonly RankingEntry[],
	filePath: string = RANKING_FILE_PATH,
): void => {
	mkdirSync(dirname(filePath), { recursive: true });
	writeFileSync(filePath, buildRankingContent(ranking), "utf8");
};
