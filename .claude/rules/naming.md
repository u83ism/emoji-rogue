# Naming

- No abbreviations, except loop counters `i`/`j`/`k`. The test is whether a reader has to decode the
  name, not its length: whole short words (`id`, `at`, `to`) are fine, and so are map coordinates
  `x`/`y` and their offsets `dx`/`dy`, which every reader of a grid game knows. Single letters and
  letter+digit names beyond those (`s0`, `d0`–`d7` in the rot.js-derived RNG/neighbour math) are
  abbreviations; rename them when they get in the way of reading. (Rewritten 2026-12-04: the old
  "no 1-2 character names" rule was broken by 116 of its 152 hits being `x`/`y` —
  docs/review-2026-12-04-architecture.md.)
- Common forbidden abbreviations and their replacements:
  - `res` → `response`
  - `dir` → `directory`
  - `idx` → `index`
  - `fn` → `function` (or a more specific name for what the function does)
  - `cb` → `callback`
  - `cfg` → `config`
  - `ctx` → `context`
  - `tmp` → `tempXxx` (name what it's temporarily holding)
- Comparator/pair arguments get concrete names, not generic `a`/`b`: e.g. `(roomA, roomB)`, not `(a, b)`.
- Union member names (item kinds, enemy kinds, event types) must be self-describing without positional
  context: `"teleport-scroll"`, never a category-generic `"scroll"` that actually means one specific scroll.
  The first member of a category never gets to squat on the category's generic name — later members would
  end up asymmetric (`"scroll"` vs `"mapping"` vs `"identify"`) and readers would need tribal knowledge to
  decode them.
