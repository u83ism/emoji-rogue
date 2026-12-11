# emoji-rogue

A CLI roguelike rendered in emoji: a modernization of original Rogue 5.4. It started as a fork of rot.js; none of its code remains (rewritten or removed by 2026-12-05 — thanked in `license.txt`'s Acknowledgements; the Alea RNG keeps its own MIT notice) — the modernized rot.js as a whole lives on the `modernization` branch.

- Rich terminal UI is in scope too, not just the emoji map: color, animation, overlays, panels and input feel are goals of the modernization, not mere permitted chrome. The width-measurement constraints are lines to stay within, not the aim (see `docs/design.md`'s コンセプト方針).
- Concept: a modernization of original Rogue 5.4 — visuals and code are modernized, **game rules and balance deliberately stay exactly as in 5.4**. Any deviation from 5.4 is to be fixed toward 5.4 by default, not raised as an open question (see `docs/design.md`'s コンセプト方針 for the only exceptions).

- Start any task that changes code by invoking the `develop` skill, whatever its size (2026-12-11: a feature-sized task was done without it, and its structure-hint and documentation steps were skipped).
- Read `docs/architecture.md` (codebase reading guide) first, then `docs/design.md` (product brief) and `docs/tasks/game.md` (active task tracker), before investigating or starting work. `docs/tasks/modernization.md` is the completed modernization history — consult it only when digging into why the fork diverged from upstream rot.js.
- Source comments: English. Commit messages: Japanese, Gitmoji-prefixed — see `.claude/rules/commits.md`.
- See `.claude/rules/` for coding conventions (functional style, error handling, naming, file structure, constraints).
