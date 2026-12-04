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
  every importer mutates directly. See `src/rng.ts`'s `createRng(seed)` for the canonical example this rule
  exists to prevent recurring.
- Prefer `const` + arrow functions over `function` declarations.
- Minimize variable scope. Prefer `const` over `let`; avoid reassignment unless the value is genuinely a
  running accumulator inside a tightly-scoped loop.
- Naming signals purity — by marking the effects, and by naming what a function returns:
  - Effect (I/O, wall-clock time, generating randomness, env vars): must be named with one of `fetch*`,
    `load*`, `read*`, `query*`, `save*`, `create*` (persistence-implying), `update*`, `delete*`, `write*`,
    `send*`, `emit*`.
  - Pure (same input → same output, no I/O, no `Date.now()`/`Math.random()`, no external state read): must
    never use those verbs. Beyond that no fixed verb list is required — `calculate*`, `format*`, `parse*`,
    `toX`, `is*`, `find*` are examples, not a whitelist. (An earlier whitelist was used by only 16% of the
    pure functions and did not tell purity apart — docs/review-2026-12-04-architecture.md, 2.⑥.)
  - The name tells what comes back. A function that takes the game state and returns the next `GameState`
    is `derive…State` (`deriveLevelUpState`, `deriveNextTurnState` — never `applyX`, which reads as
    mutating its argument); one that builds a fresh `GameState` from scratch is `build…GameState`
    (`buildDungeonGameState`). Decided 2026-12-04 by the human: a name that shows its return value reads
    better than one that hides it. Functions returning the state bundled with a result (`applyMove` →
    `MoveOutcome`, `resolve*` → `…Result`) are not yet decided — don't invent a scheme for them alone.
  - Randomness: *generating* it (`Math.random()`, a time-based seed, `createRng()` without a seed) is an
    effect. Taking an `RngState` and returning the value together with the next `RngState` is pure — the
    same state in gives the same roll out, which is what makes seeds and replays work. Such functions are
    `roll*` / `draw*` (`rollDamageDice`, `drawItemKind`).
- Events / notification-shaped data are plain discriminated unions (`{ type: "...", payload: {...} }`), never
  class instances.
- Branching over a union's members (item kinds, enemy kinds, event types) must be either a per-kind lookup
  table (`Readonly<Record<Kind, Value>>` — see `balance.ts`'s `ENEMY_MAX_HP` idiom) or an exhaustive
  `switch` the compiler checks (no `default`; end a non-returning switch with `kind satisfies never`).
  `if`-chains over a union are forbidden past ~3 branches: they carry no exhaustiveness check, so a newly
  added member silently falls into whatever the last branch does (the `applyUseItem` near-miss this rule
  exists to prevent — its trailing block silently treated any unhandled kind as a healing potion).
  - One exception: a chain of **type guards** that narrows a value into its shapes, where the final branch
    only compiles because every other shape was returned before it — a member left unhandled is a type
    error, so the chain *does* carry an exhaustiveness check. Neither a switch over a derived value nor a
    lookup table can narrow the value itself without a cast. Precedent: `src/game/items/itemShape.ts`'s
    `viewHeldItem`/`viewFloorItem` (human-approved 2026-12-02). Keep such a chain to one place and let
    the rest of the code switch over its result.
