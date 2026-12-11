---
name: develop
description: Spec check → implement → test (if logic involved) → update progress docs. Use for every development task in this repo that changes code, whatever its size — an item from docs/tasks/game.md ("これを実装お願いします"), a feature, a fix, a refactor (e.g. "add original Rogue's D command", "convert MinHeap to a factory function").
---

1. **Prep**: read `docs/architecture.md` (codebase reading guide, including its dev-command pitfalls),
   `docs/design.md` (product brief) and `docs/tasks/game.md` (active task tracker) to understand the
   spec/constraints for the task at hand.
2. **Implement**: form an implementation plan, then write code following `.claude/rules/`. When the
   task brings something in line with original Rogue 5.4 (most tasks here): find the function in
   `lcn2/rogue5.4`, write what it does into `docs/rogue-5.4-spec.md` with file:line, test that, then
   implement — and **look for every other place that calls the same original function** and check those
   too. (2026-12-02: `find_floor()` places the items, the amulet, the traps, the stairs and the player;
   only the player had been ported, and the items sat in corridors 30% of the time until a review
   measured it — docs/review-2026-12-02.md.)
   If the implementation would depart from the original in any way — even only in how it draws on the
   rng — ask the human before implementing it, with the reason; a departure is the human's to decide
   (`docs/design.md`'s コンセプト方針), never something to report afterwards. (2026-12-11: the AI chose
   not to shuffle `D`'s list on the rng and only said so in the completion report.)
3. **Test**: if the change involves logic (not pure config/docs), write or update the corresponding
   `foo.test.ts` and run `npm test` — for a few files, `npm test -- <path>`. Skip only for changes that
   touch no logic. (`npm test` copes with a lower-case drive letter by itself since 2026-12-02; `npx vitest`
   started directly does not, and a hook stops it — see `docs/architecture.md`.)
4. **Structure check**: run `npm run lint` (which includes `scripts/check-structure.ts`) and act on
   what it reports per `.claude/rules/file-structure.md`: errors must be resolved within this task — by
   splitting, or by a **human-approved** justification (never self-authorized); a folder-limit error means
   proposing a domain split for the human to ratify. A full folder that keeps a new file out of the
   folder it belongs in counts as the same error: stop and propose, never place the file elsewhere
   (rule in `file-structure.md`). Every hint shown for the files being changed must be
   listed in the completion report, each with a one-line verdict: split now (by responsibility, not to
   get under a number), or keep as is and why. (This step exists because 50 milestones of "append one
   branch per feature" quietly grew `advanceTurn.ts` to 805 lines before anyone checked. The hint verdicts
   were added 2026-12-04: a hint that only "deserved a mention" was silently passed over, while errors
   were always reported — docs/review-2026-12-04-architecture.md. Unverified whether this works.)
5. **Update progress docs**: update `docs/tasks/game.md` to check off the completed item(s) and note any
   new follow-up tasks discovered along the way. Once a milestone is complete, move its whole section
   verbatim to the end of `docs/tasks/game-history.md`, leaving `game.md` with only the design policy,
   the to-do list (やること) and the items awaiting the human's decision (判断待ち). Background, rationale
   and conditional deferrals go to `docs/tasks/game-notes.md`, not into `game.md` (split 2026-11-20 after
   the backlog had become a mix of tasks, finished records and notes). (This sentence exists because 39 completed milestones piled up in `game.md` until the
   tracker no longer fit in a single read — 2026-11-12.)
6. **Keep documentation truthful**: if the change makes any project documentation wrong — player-facing
   behavior, codebase structure, commands, whatever document describes the thing you just changed — update
   that documentation in the same task. Deliberately phrased abstractly: the point is "docs must not lie
   about the current state", not a fixed file list. (This step exists because the codebase reading guide
   still said "the game layer does not exist yet" 61 milestones after it started existing.)
   For a change to a command or anything else the player sees, check at least
   `docs/rogue-5.4-differences.md`, the key tables of `README.md` and `README.en.md`, and the in-game
   manual (`src/shell/i18n/*/textPageText.ts`). (2026-12-11: `c` and `D` were added, but the
   differences document still listed them as missing and the READMEs had no row for them.)
