---
name: review-function-names
description: Regenerate the function inventory (every named function under src/, classified pure / effect by its body, with its return type) and review the names against .claude/rules/functional-style.md. Use when asked to "関数名を見直して" / "関数の棚卸し" / "review-function-names", or after a batch of new functions when names feel off.
---

# Review function names

Names in this repo are meant to show what a function does to the world and what it returns
(`.claude/rules/functional-style.md`'s naming section). Whether a name does that can't be judged from the
name alone, so this starts from what each function's body actually does. Born 2026-12-04, when the
inventory showed the pure-verb whitelist was used by 16% of pure functions and `apply*` (84 functions)
read as mutating to the human — leading to the `derive…State` rule.

1. **Regenerate**: `npm run docs:functions` writes `docs/function-inventory.md` (generated — never edit it
   by hand). The scripts are `scripts/inventory-functions.ts` and `scripts/function-inventory/`.
2. **Read the 規約との食い違い section first**: effect verbs on pure functions, effects without an effect
   verb, and `GameState`-returning functions not named `derive…State` / `build…GameState`. Check each
   against the code before believing it — the classifier is a heuristic: it cannot follow effects through
   methods of a passed-in object (`platform.saveGame(…)`), and it does not see `push`-style mutation of
   arguments.
3. **Then the per-verb tables**, for what the rule doesn't catch: one verb used for different return
   shapes, a vague verb (`handle`, `process`) hiding what the function returns, two verbs used for the
   same thing.
4. **Propose, don't rename**: names are vocabulary the human reads, and the human's sense of what a name
   says is the deciding one (2026-12-04: `apply` read as mutating to them, though it was pure). Present
   each candidate as current → proposed with the reason, grouped by pattern, and say how many call
   sites each rename touches. A pattern decision ("every X returning Y is named Z") goes into
   `functional-style.md`; don't invent a scheme for a group the human hasn't decided on.
5. **Apply only what's ratified**: rename with a scratchpad script that counts every match first and
   writes nothing unless the counts are as expected (global rules). Leave past-event records alone —
   `docs/review-*.md`, `docs/tasks/game-history.md`, `docs/tasks/modernization.md`, and rule/skill text
   that tells the story of an incident under its old name. A rename that lengthens lines can push a file
   over the 200-line limit; that is a split-or-exception decision for the human, not a reason to shorten
   the name.
6. **Regenerate and commit**: `npm run docs:functions` again, `npm run check`, and commit the renames
   together with the regenerated `docs/function-inventory.md`.
