# Functional style

Functional Core, Imperative Shell: pure computation in the core, a thin effectful shell at the edges.

- No classes. No inheritance-based polymorphism (abstract base + subclasses). Use a shared function-shaped
  type (e.g. `type Fov = (originX, originY, radius, callback) => void`) plus an independent factory function
  per variant, instead of a class hierarchy.
- No DI containers. Dependencies are passed as plain function arguments, or via partial application
  (`createXWorkflow(port)`), never injected through a container or decorator.
- No shared mutable module-level state. If a factory needs internal mutable state, keep it inside a closure
  returned by the factory (e.g. `createMinHeap()` closing over an internal array) — that is fine, it's not
  global. What is forbidden is a value like the old `rng.ts` singleton (`export default new RNG()...`) that
  every importer mutates directly. See `src/rng.ts`'s `toRng(state)` (a stream closed over its own state) for
  the canonical example this rule exists to prevent recurring.
- Prefer `const` + arrow functions over `function` declarations.
- Minimize variable scope. Prefer `const` over `let`; avoid reassignment unless the value is genuinely a
  running accumulator inside a tightly-scoped loop.
- Naming signals purity — by marking the effects, and by naming what a function returns:
  - Effect (I/O, wall-clock time, generating randomness, env vars): must be named with one of `fetch*`,
    `load*`, `read*`, `query*`, `save*`, `create*` (persistence-implying), `update*`, `delete*`, `write*`,
    `send*`, `emit*`, `perform*` (carries out effects of several kinds — `performScreenEffect`; added
    2026-12-04, when no verb above fitted it), `leave*` (leaves the app: Ink's exit, or back to the title —
    `leave`; added 2026-12-04, the human read it as plainly effectful).
  - Not counted as an effect: a function that only updates React state (`setX` from `useState`) — the
    screen's own state, not the outside world. It keeps the ordinary UI name it reads best with (`open`,
    `close`, `handleInput`); forcing an effect verb onto it would only make it harder to read (decided
    2026-12-04 by the human). Anything else a hook hands out can reach past the screen (Ink's `exit`
    ends the process) and does count.
  - Pure (same input → same output, no I/O, no `Date.now()`/`Math.random()`, no external state read): must
    never use those verbs. Beyond that no fixed verb list is required — `calculate*`, `format*`, `parse*`,
    `toX`, `is*`, `find*` are examples, not a whitelist. (An earlier whitelist was used by only 16% of the
    pure functions and did not tell purity apart — docs/review-2026-12-04-architecture.md, 2.⑥.)
  - The name tells what comes back. Decided 2026-12-04 by the human: a name that shows its return value
    reads better than one that hides it.
    - A function that works out what the game comes to from the current state is `derive` + the name of
      what it returns: the next `GameState` → `derive…State` (`deriveLevelUpState`, `deriveNextTurnState`);
      the state bundled with a result → `derive` + the result type's name (`deriveEnemyAttackResult` →
      `EnemyAttackResult`, `deriveMoveOutcome` → `MoveOutcome`, `derivePoisonDrain` → `PoisonDrain`). Give
      an anonymous result shape a type name first. Never `applyX` (reads as mutating its argument) or
      `resolveX` (says nothing about what comes back).
    - One that builds a fresh `GameState` from scratch is `build…GameState` (`buildDungeonGameState`);
      `build` + the thing built for any other value assembled from parts (`buildEventLog`, `buildFrameGrid`).
    - Smaller values, by what the function does to get them: `format*` makes a string; `to*` converts a
      value into another shape (`toEnemyCell`, `toPageStep`); `find*` looks something up and may return
      `undefined` (`findStairsRefusal`, `findArmorWearOutcome`); `pick*` chooses one out of a set of
      candidates, usually by rng (`pickByWeight`); `calculate*` / `count*` give a number; `normalize*` tidies
      a value; `is*` / `has*` / `can*` answer yes or no; `with*` gives back a copy of what it was handed,
      the same type, with one part changed (`withEvents` — JavaScript's own `Array.prototype.with`;
      added 2026-12-05 by the human).
    - `decide*` is kept for the bot choosing its move, and only when what comes back is a decision type
      named `…Decision` (`decideAction` → `BotDecision`, `decideWeaponToThrow` → `ThrowDecision`).
      A bot function that returns a plain value is named by that value like any other: `pickWeaponToEquip`
      picks an item id out of the pack, `findSecretSearchStep` may find none (decided 2026-12-04 by
      the human).
  - Randomness: *generating* it (`Math.random()`, a time-based seed such as `Date.now()`) is an
    effect. Taking an `RngState` and returning the value together with the next `RngState` is pure — the
    same state in gives the same roll out, which is what makes seeds and replays work. Such functions are
    `roll*` / `draw*` (`rollDamageDice`, `drawItemKind`). One that rolls a yes/no — a die checked
    against a threshold, original Rogue's `rnd(100) < x` — says both: `rollIs…` (`rollIsCarryingItem`).
    Don't split it into a draw and a comparison: the roll and its outcome are one check, and the
    comparison alone would be an empty function (decided 2026-12-05 by the human).
- Events / notification-shaped data are plain discriminated unions (`{ type: "...", payload: {...} }`), never
  class instances.
- Branching over a union's members (item kinds, enemy kinds, event types) must be either a per-kind lookup
  table (`Readonly<Record<Kind, Value>>` — see `balance.ts`'s `ENEMY_MAX_HP` idiom) or an exhaustive
  `switch` the compiler checks. No `default` that takes in the remaining members: a switch that returns a
  value needs none (a missing case is already a type error), and a non-returning one checks with
  `default: kind satisfies never;` — the only `default` allowed. Put after the switch instead, the check
  fails even when every case is handled: each `break` leaves with its own member, so the type is not
  narrowed to `never` there (checked with `tsc --strict`, 2026-12-05).
  `if`-chains over a union are forbidden past ~3 branches: they carry no exhaustiveness check, so a newly
  added member silently falls into whatever the last branch does (the `applyUseItem` near-miss this rule
  exists to prevent — its trailing block silently treated any unhandled kind as a healing potion).
  - One exception: a chain of **type guards** that narrows a value into its shapes, where the final branch
    only compiles because every other shape was returned before it — a member left unhandled is a type
    error, so the chain *does* carry an exhaustiveness check. Neither a switch over a derived value nor a
    lookup table can narrow the value itself without a cast. Precedent: `src/game/items/itemShape.ts`'s
    `viewHeldItem`/`viewFloorItem` (human-approved 2026-12-02). Keep such a chain to one place and let
    the rest of the code switch over its result.
