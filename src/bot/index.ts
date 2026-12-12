// Public API for the headless autoplay bot (scripts/run-bot.ts), separate
// from src/game/index.ts because this is a dev/analysis tool, not part of
// the shipped game.

export { findAdjacentEnemyDirection } from "./combat/combatPolicy.ts";
export type { BotGoal, BotGoalKind } from "./goals.ts";
export type { TurnLogEntry } from "./log.ts";
export { buildTurnLogEntry } from "./log.ts";
export type { BotMemory } from "./memory.ts";
export { buildInitialBotMemory } from "./memory.ts";
export type { BotDecision } from "./policy.ts";
export { decideAction, STAGNATION_QUIT_TURNS } from "./policy.ts";
