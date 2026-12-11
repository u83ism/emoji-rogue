// Release-granularity lint for the save and replay format numbers (decided
// 2026-12-11). From 1.0.0 a save loads across releases, through one
// conversion per format step (src/game/format/saveMigrations.ts) and one
// fixture per format. Only released formats reach players, so a format is
// bumped at most once per release (a merge into main): a second change
// before the release changes the unreleased format in place — its
// conversion, its fixture — instead of adding a step no player will ever
// take. A rule in text alone gets forgotten at the next format change, so
// this blocks.
//
// Compares the working tree's SAVE_FORMAT_VERSION and REPLAY_FORMAT_VERSION
// with main's (the local branch, else origin/main): each may be the same or
// one above. Skips, saying so, where neither ref exists (a shallow clone).

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const FORMATS = [
	{
		name: "SAVE_FORMAT_VERSION",
		path: "src/game/format/saveFormat.ts",
	},
	{
		name: "REPLAY_FORMAT_VERSION",
		path: "src/game/format/replayFormat.ts",
	},
] as const;

const RELEASE_REFS = ["main", "origin/main"] as const;

/** The number `name` is set to in `source`, or undefined when it is not there. */
const findVersion = (source: string, name: string): number | undefined => {
	const match = new RegExp(`export const ${name} = (\\d+);`).exec(source);
	return match?.[1] === undefined ? undefined : Number(match[1]);
};

/** `path` as `ref` has it, or undefined when git cannot show it. */
const readAtRef = (ref: string, path: string): string | undefined => {
	try {
		return execFileSync("git", ["show", `${ref}:${path}`], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		});
	} catch {
		return undefined;
	}
};

const releaseRef = RELEASE_REFS.find(
	(ref) => readAtRef(ref, FORMATS[0].path) !== undefined,
);
if (releaseRef === undefined) {
	console.log("check-format-versions: no main to compare with; skipped.");
	process.exit(0);
}

const problems = FORMATS.flatMap(({ name, path }) => {
	const current = findVersion(readFileSync(path, "utf8"), name);
	const released = findVersion(readAtRef(releaseRef, path) ?? "", name);
	if (current === undefined || released === undefined) {
		return [`${name}: not found in ${path} (here or on ${releaseRef}).`];
	}
	if (current - released > 1) {
		return [
			`${name} is ${current}, but ${releaseRef} has ${released}: a format goes up at most once per release. Fold the changes into ${released + 1} (its conversion and fixture) instead.`,
		];
	}
	if (current < released) {
		return [`${name} is ${current}, below ${releaseRef}'s ${released}.`];
	}
	return [];
});

if (problems.length > 0) {
	for (const problem of problems) {
		console.error(`error: ${problem}`);
	}
	process.exit(1);
}
