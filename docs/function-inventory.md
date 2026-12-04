# 関数名の棚卸し

`src/`のテスト以外の、名前の付いた関数を全部集め、名前ではなく本体の中身で「純粋/副作用あり」に分けた一覧。命名の規約(`.claude/rules/functional-style.md`)を見直す材料。**生成物なので手で直さない**(`npm run docs:functions`、`review-function-names`スキル)。コミット 547093b 時点。

## 判定の仕方

| 判定 | 意味 |
|---|---|
| 副作用 | 本体で外の世界に触れる: `Math.random`・`Date.now`・`new Date()`・引数なしの`createRng()`・`node:fs`など・`process`・`console`・タイマー・`window`など |
| 副作用(間接) | 自分では触れないが、副作用の関数を名前で呼んでいる |
| フック | Reactのフック(`use*`)を呼ぶ。画面の状態を持つ |
| 外側を書き換え | 自分の外で宣言された変数・オブジェクトに代入している(閉包の中の状態など) |
| 純粋 | 上のどれも無い |

- 「名前」は`const x = () => …`・`function`・オブジェクトのメソッドの名前。無名のコールバックは含まない。関数の中の関数は「内側(外の関数名)」
- 動詞は名前の先頭の小文字の並び(`deriveLevelUpState`→`derive`)。大文字で始まるものはコンポーネント名
- 戻り値の型は、書かれているときだけ(`-`は推論任せ)

**限界**: 引数で渡された物のメソッド越しの副作用(`platform.saveGame(…)`・`stdout.write(…)`)は追えない(名前で呼ぶ関数だけをたどる)。引数の中身の書き換えは代入の形でしか見ない(`push`などは見ない)。同じ名前の関数が複数あるときは、どれか1つが副作用なら「間接」にする

## 全体

全652個。純粋614・外側を書き換え4・副作用20・フック6・副作用(間接)8。

## 規約との食い違い(9)

| 名前 | 食い違い | 判定 | 戻り値 | 場所 |
|---|---|---|---|---|
| `createInitialBotMemory` | 副作用の動詞なのに純粋 | 純粋 | `BotMemory` | [src/bot/memory.ts:22](../src/bot/memory.ts#L22) |
| `updateMemoryForTurn` | 副作用の動詞なのに純粋 | 純粋 | `BotMemory` | [src/bot/memory.ts:63](../src/bot/memory.ts#L63) |
| `close` | 副作用なのに副作用の動詞でない | 副作用 | `void` | [src/shell/inventoryInteraction.ts:58](../src/shell/inventoryInteraction.ts#L58) |
| `handleInput` | 副作用なのに副作用の動詞でない | 副作用 | `Action \| undefined` | [src/shell/inventoryInteraction.ts:65](../src/shell/inventoryInteraction.ts#L65) |
| `open` | 副作用なのに副作用の動詞でない | 副作用 | `-` | [src/shell/inventoryInteraction.ts:137](../src/shell/inventoryInteraction.ts#L137) |
| `recordRun` | 副作用なのに副作用の動詞でない | 副作用 | `void` | [src/shell/ranking/useRanking.ts:34](../src/shell/ranking/useRanking.ts#L34) |
| `leave` | 副作用なのに副作用の動詞でない | 副作用 | `void` | [src/shell/screens/app.tsx:65](../src/shell/screens/app.tsx#L65) |
| `carryOut` | 副作用なのに副作用の動詞でない | 副作用 | `void` | [src/shell/screens/app.tsx:74](../src/shell/screens/app.tsx#L74) |
| `readTerminalSize` | 副作用の動詞なのに純粋 | 純粋 | `TerminalSize \| undefined` | [src/shell/screens/terminalFit.tsx:26](../src/shell/screens/terminalFit.tsx#L26) |

## 動詞ごとの数

| 動詞 | 個数 | 内訳 |
|---|---|---|
| `derive` | 109 | 純粋109 |
| `is` | 80 | 純粋80 |
| `build` | 38 | 純粋38 |
| `format` | 36 | 純粋36 |
| `find` | 35 | 純粋35 |
| `calculate` | 34 | 純粋34 |
| `draw` | 30 | 純粋29・外側を書き換え1 |
| `(コンポーネント名)` | 22 | 純粋20・フック2 |
| `to` | 22 | 純粋22 |
| `roll` | 13 | 純粋13 |
| `get` | 11 | 純粋10・外側を書き換え1 |
| `count` | 9 | 純粋9 |
| `decide` | 8 | 純粋8 |
| `parse` | 8 | 純粋8 |
| `save` | 8 | 副作用4・副作用(間接)4 |
| `load` | 7 | 副作用4・副作用(間接)3 |
| `list` | 6 | 純粋6 |
| `pick` | 6 | 純粋6 |
| `advance` | 5 | 純粋5 |
| `can` | 5 | 純粋5 |
| `remove` | 5 | 純粋5 |
| `use` | 5 | フック4・副作用1 |
| `add` | 4 | 純粋4 |
| `collect` | 4 | 純粋4 |
| `has` | 4 | 純粋4 |
| `create` | 3 | 純粋1・副作用2 |
| `render` | 3 | 純粋3 |
| `step` | 3 | 純粋3 |
| `append` | 2 | 純粋2 |
| `center` | 2 | 純粋2 |
| `check` | 2 | 純粋2 |
| `delete` | 2 | 副作用1・副作用(間接)1 |
| `dice` | 2 | 純粋2 |
| `dig` | 2 | 純粋2 |
| `drain` | 2 | 純粋2 |
| `edit` | 2 | 純粋2 |
| `leave` | 2 | 副作用1・純粋1 |
| `move` | 2 | 純粋2 |
| `name` | 2 | 純粋2 |
| `pad` | 2 | 純粋2 |
| `read` | 2 | 副作用1・純粋1 |
| `record` | 2 | 副作用1・純粋1 |
| `rolls` | 2 | 純粋2 |
| `score` | 2 | 純粋2 |
| `set` | 2 | 外側を書き換え2 |
| `split` | 2 | 純粋2 |
| `sum` | 2 | 純粋2 |
| `update` | 2 | 純粋1・副作用1 |
| `validate` | 2 | 純粋2 |
| `view` | 2 | 純粋2 |
| `with` | 2 | 純粋2 |
| `wrap` | 2 | 純粋2 |
| `act` | 1 | 純粋1 |
| `always` | 1 | 純粋1 |
| `aquator` | 1 | 純粋1 |
| `array` | 1 | 純粋1 |
| `arrow` | 1 | 純粋1 |
| `asks` | 1 | 純粋1 |
| `at` | 1 | 純粋1 |
| `attack` | 1 | 純粋1 |
| `bear` | 1 | 純粋1 |
| `blanks` | 1 | 純粋1 |
| `carry` | 1 | 副作用1 |
| `carve` | 1 | 純粋1 |
| `cell` | 1 | 純粋1 |
| `choose` | 1 | 純粋1 |
| `chunk` | 1 | 純粋1 |
| `clamp` | 1 | 純粋1 |
| `clone` | 1 | 純粋1 |
| `close` | 1 | 副作用1 |
| `color` | 1 | 純粋1 |
| `compute` | 1 | 純粋1 |
| `dart` | 1 | 純粋1 |
| `decode` | 1 | 純粋1 |
| `deep` | 1 | 純粋1 |
| `distance` | 1 | 純粋1 |
| `empty` | 1 | 純粋1 |
| `encode` | 1 | 純粋1 |
| `err` | 1 | 純粋1 |
| `escape` | 1 | 純粋1 |
| `filter` | 1 | 純粋1 |
| `fly` | 1 | 純粋1 |
| `forgets` | 1 | 純粋1 |
| `grid` | 1 | 純粋1 |
| `group` | 1 | 純粋1 |
| `guard` | 1 | 純粋1 |
| `guarded` | 1 | 純粋1 |
| `handle` | 1 | 副作用1 |
| `identify` | 1 | 純粋1 |
| `in` | 1 | 純粋1 |
| `insert` | 1 | 純粋1 |
| `integer` | 1 | 純粋1 |
| `item` | 1 | 純粋1 |
| `join` | 1 | 純粋1 |
| `jump` | 1 | 純粋1 |
| `keep` | 1 | 純粋1 |
| `kind` | 1 | 純粋1 |
| `leads` | 1 | 純粋1 |
| `literal` | 1 | 純粋1 |
| `merge` | 1 | 純粋1 |
| `mysterious` | 1 | 純粋1 |
| `never` | 1 | 純粋1 |
| `normalize` | 1 | 純粋1 |
| `object` | 1 | 純粋1 |
| `ok` | 1 | 純粋1 |
| `on` | 1 | 純粋1 |
| `open` | 1 | 副作用1 |
| `optional` | 1 | 純粋1 |
| `or` | 1 | 純粋1 |
| `paginate` | 1 | 純粋1 |
| `pair` | 1 | 純粋1 |
| `passable` | 1 | 純粋1 |
| `picked` | 1 | 純粋1 |
| `put` | 1 | 純粋1 |
| `refine` | 1 | 純粋1 |
| `replace` | 1 | 純粋1 |
| `reveals` | 1 | 純粋1 |
| `rust` | 1 | 純粋1 |
| `same` | 1 | 純粋1 |
| `scorpion` | 1 | 純粋1 |
| `seed` | 1 | 純粋1 |
| `sensed` | 1 | 純粋1 |
| `shape` | 1 | 純粋1 |
| `should` | 1 | 純粋1 |
| `shuffle` | 1 | 純粋1 |
| `steal` | 1 | 純粋1 |
| `teleport` | 1 | 純粋1 |
| `tiles` | 1 | 純粋1 |
| `toggle` | 1 | 純粋1 |
| `trace` | 1 | 純粋1 |
| `trapdoor` | 1 | 純粋1 |
| `vampire` | 1 | 純粋1 |
| `wraith` | 1 | 純粋1 |

## 一覧(動詞ごと)

### `derive` (109)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `deriveActionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:301](../src/game/nextTurnState.ts#L301) |
| `deriveAdjacentActionResult` | 純粋 |  | `EnemyActionResult` | 公開 | [src/game/enemies/turn/adjacentAction.ts:161](../src/game/enemies/turn/adjacentAction.ts#L161) |
| `deriveAmuletPickupState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/pickups.ts:83](../src/game/items/inventory/pickups.ts#L83) |
| `deriveArmorRust` | 純粋 |  | `ArmorRust` | 公開 | [src/game/items/equipment/armorRust.ts:24](../src/game/items/equipment/armorRust.ts#L24) |
| `deriveAscentState` | 純粋 |  | `GameState` | 公開 | [src/game/floor/transitions.ts:112](../src/game/floor/transitions.ts#L112) |
| `deriveBlindnessCuredState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/potions/healing.ts:10](../src/game/items/potions/healing.ts#L10) |
| `deriveBoltState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:47](../src/game/items/wands/boltWands.ts#L47) |
| `deriveCarriedItemsDropState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/enemyPack.ts:80](../src/game/enemies/enemyPack.ts#L80) |
| `deriveChaseOrBiteResult` | 純粋 |  | `EnemyActionResult` | ファイル内 | [src/game/enemies/turn/action.ts:171](../src/game/enemies/turn/action.ts#L171) |
| `deriveCountdownTickState` | 純粋 |  | `GameState` | ファイル内 | [src/game/turnEnd/statusCountdowns.ts:47](../src/game/turnEnd/statusCountdowns.ts#L47) |
| `deriveCurseBlockedState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/equipment/equipment.ts:32](../src/game/items/equipment/equipment.ts#L32) |
| `deriveDartPoisonState` | 純粋 |  | `GameState` | ファイル内 | [src/game/traps/trapEffects.ts:50](../src/game/traps/trapEffects.ts#L50) |
| `deriveDescentState` | 純粋 |  | `GameState` | 公開 | [src/game/floor/transitions.ts:95](../src/game/floor/transitions.ts#L95) |
| `deriveDragonFlameResult` | 純粋 |  | `DragonFlameResult` | 公開 | [src/game/enemies/abilities/dragonFlame.ts:166](../src/game/enemies/abilities/dragonFlame.ts#L166) |
| `deriveEnemyActionResult` | 純粋 |  | `EnemyActionResult` | 公開 | [src/game/enemies/turn/action.ts:78](../src/game/enemies/turn/action.ts#L78) |
| `deriveEnemyAttackResult` | 純粋 |  | `EnemyAttackResult` | 公開 | [src/game/enemies/enemyAttack.ts:121](../src/game/enemies/enemyAttack.ts#L121) |
| `deriveEnemyHitState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/combat.ts:75](../src/game/combat/combat.ts#L75) |
| `deriveEnemyMovementResult` | 純粋 |  | `EnemyMovementResult` | 公開 | [src/game/enemies/turn/enemyMovement.ts:182](../src/game/enemies/turn/enemyMovement.ts#L182) |
| `deriveEnemyPickupsState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/enemyPack.ts:146](../src/game/enemies/enemyPack.ts#L146) |
| `deriveEnemyTeleportState` | 純粋 |  | `GameState` | 公開 | [src/game/teleport.ts:76](../src/game/teleport.ts#L76) |
| `deriveEnemyTurnResult` | 純粋 |  | `EnemyTurnResult` | 公開 | [src/game/enemies/turn/enemySpeed.ts:42](../src/game/enemies/turn/enemySpeed.ts#L42) |
| `deriveEnemyTurnState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/enemies.ts:31](../src/game/enemies/enemies.ts#L31) |
| `deriveExperienceGainState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/experience.ts:47](../src/game/combat/experience.ts#L47) |
| `deriveExploredState` | 純粋 |  | `GameState` | 公開 | [src/game/vision.ts:61](../src/game/vision.ts#L61) |
| `deriveFlameStrikesState` | 純粋 |  | `GameState` | ファイル内 | [src/game/enemies/enemies.ts:174](../src/game/enemies/enemies.ts#L174) |
| `deriveFleeingTheftResult` | 純粋 |  | `FleeingTheftResult` | 公開 | [src/game/enemies/abilities/enemyFlee.ts:85](../src/game/enemies/abilities/enemyFlee.ts#L85) |
| `deriveFloorTransitionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/floor/transitions.ts:20](../src/game/floor/transitions.ts#L20) |
| `deriveFloorTurnCounterTickState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:181](../src/game/nextTurnState.ts#L181) |
| `deriveFlytrapAttackResult` | 純粋 |  | `FlytrapAttackResult` | 公開 | [src/game/enemies/abilities/flytrapHold.ts:24](../src/game/enemies/abilities/flytrapHold.ts#L24) |
| `deriveGoldPickupState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/pickups.ts:106](../src/game/items/inventory/pickups.ts#L106) |
| `deriveHastePotionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/potions/potions.ts:28](../src/game/items/potions/potions.ts#L28) |
| `deriveHealingPotionState` | 純粋 |  | `GameState` | 公開 | [src/game/items/potions/healing.ts:23](../src/game/items/potions/healing.ts#L23) |
| `deriveHungerTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/hunger.ts:85](../src/game/turnEnd/hunger.ts#L85) |
| `deriveIceMonsterAttackResult` | 純粋 |  | `IceMonsterAttackResult` | 公開 | [src/game/enemies/abilities/iceMonsterFreeze.ts:27](../src/game/enemies/abilities/iceMonsterFreeze.ts#L27) |
| `deriveIntendedActionResult` | 純粋 |  | `EnemyActionResult` | ファイル内 | [src/game/enemies/turn/action.ts:134](../src/game/enemies/turn/action.ts#L134) |
| `deriveItemActionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:227](../src/game/nextTurnState.ts#L227) |
| `deriveItemDropState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/drop.ts:58](../src/game/items/inventory/drop.ts#L58) |
| `deriveItemEffectState` | 純粋 |  | `GameState` | 公開 | [src/game/items/itemEffect.ts:60](../src/game/items/itemEffect.ts#L60) |
| `deriveItemPickupState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/pickups.ts:23](../src/game/items/inventory/pickups.ts#L23) |
| `deriveLevelsGainedState` | 純粋 |  | `GameState` | ファイル内 | [src/game/combat/experience.ts:15](../src/game/combat/experience.ts#L15) |
| `deriveLevelUpState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/experience.ts:71](../src/game/combat/experience.ts#L71) |
| `deriveLookWakeState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/wakeMonster.ts:151](../src/game/enemies/wakeMonster.ts#L151) |
| `deriveMagicDetectionPotionState` | 純粋 |  | `GameState` | 公開 | [src/game/items/potions/magicDetection.ts:24](../src/game/items/potions/magicDetection.ts#L24) |
| `deriveMagicMissileWandStrikeState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:72](../src/game/items/wands/wands.ts#L72) |
| `deriveMedusaGazeResult` | 純粋 |  | `MedusaGazeResult` | 公開 | [src/game/enemies/abilities/medusaGaze.ts:26](../src/game/enemies/abilities/medusaGaze.ts#L26) |
| `deriveMissedArrowDropState` | 純粋 |  | `GameState` | ファイル内 | [src/game/traps/trapEffects.ts:17](../src/game/traps/trapEffects.ts#L17) |
| `deriveMissileLandingState` | 純粋 |  | `GameState` | 公開 | [src/game/items/missileLanding.ts:46](../src/game/items/missileLanding.ts#L46) |
| `deriveMoveOutcome` | 純粋 |  | `MoveOutcome` | ファイル内 | [src/game/nextTurnState.ts:110](../src/game/nextTurnState.ts#L110) |
| `deriveNextTurnState` | 純粋 |  | `GameState` | 公開 | [src/game/nextTurnState.ts:404](../src/game/nextTurnState.ts#L404) |
| `derivePlayerAttackState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/combat.ts:159](../src/game/combat/combat.ts#L159) |
| `derivePlayerTurnEndState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:213](../src/game/nextTurnState.ts#L213) |
| `derivePoisonDrain` | 純粋 |  | `PoisonDrain` | 公開 | [src/game/combat/strength.ts:49](../src/game/combat/strength.ts#L49) |
| `deriveRandomTeleportState` | 純粋 |  | `GameState` | 公開 | [src/game/teleport.ts:43](../src/game/teleport.ts#L43) |
| `deriveRegenerationTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/regeneration.ts:25](../src/game/turnEnd/regeneration.ts#L25) |
| `deriveRingRemovalState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/rings/rings.ts:37](../src/game/items/rings/rings.ts#L37) |
| `deriveRoomEntryWakeState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/wakeMonster.ts:126](../src/game/enemies/wakeMonster.ts#L126) |
| `deriveScrollWastedState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:29](../src/game/items/equipment/equipmentScrolls.ts#L29) |
| `deriveSearchingRingTickState` | 純粋 |  | `GameState` | 公開 | [src/game/search.ts:88](../src/game/search.ts#L88) |
| `deriveSearchState` | 純粋 |  | `GameState` | 公開 | [src/game/search.ts:31](../src/game/search.ts#L31) |
| `deriveStairsState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:277](../src/game/nextTurnState.ts#L277) |
| `deriveStarvationTurnState` | 純粋 |  | `GameState` | ファイル内 | [src/game/turnEnd/hunger.ts:34](../src/game/turnEnd/hunger.ts#L34) |
| `deriveStateWithEvents` | 純粋 |  | `GameState` | 公開 | [src/game/events.ts:966](../src/game/events.ts#L966) |
| `deriveStatusCountdownTicksState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/statusCountdowns.ts:70](../src/game/turnEnd/statusCountdowns.ts#L70) |
| `deriveStrengthChangeState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/strength.ts:96](../src/game/combat/strength.ts#L96) |
| `deriveTeleportationRingTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/ringTeleport.ts:14](../src/game/turnEnd/ringTeleport.ts#L14) |
| `deriveThiefGoldDropState` | 純粋 |  | `GameState` | ファイル内 | [src/game/combat/combat.ts:36](../src/game/combat/combat.ts#L36) |
| `deriveThrowItemState` | 純粋 |  | `GameState` | 公開 | [src/game/items/throw.ts:61](../src/game/items/throw.ts#L61) |
| `deriveTimedPotionState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/statusCountdowns.ts:137](../src/game/turnEnd/statusCountdowns.ts#L137) |
| `deriveToggleArmorEquipState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipment.ts:127](../src/game/items/equipment/equipment.ts#L127) |
| `deriveToggleRingEquipState` | 純粋 |  | `GameState` | 公開 | [src/game/items/rings/rings.ts:71](../src/game/items/rings/rings.ts#L71) |
| `deriveToggleWeaponEquipState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipment.ts:49](../src/game/items/equipment/equipment.ts#L49) |
| `deriveTrapTriggerState` | 純粋 |  | `GameState` | 公開 | [src/game/traps/trapTrigger.ts:58](../src/game/traps/trapTrigger.ts#L58) |
| `deriveTurnEndTicksState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:194](../src/game/nextTurnState.ts#L194) |
| `deriveUseAggravateMonstersScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:156](../src/game/items/scrolls/scrolls.ts#L156) |
| `deriveUseCancellationWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:90](../src/game/items/wands/teleportWands.ts#L90) |
| `deriveUseColdWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:155](../src/game/items/wands/boltWands.ts#L155) |
| `deriveUseConfuseMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:50](../src/game/items/scrolls/scrolls.ts#L50) |
| `deriveUseCreateMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:117](../src/game/items/scrolls/scrolls.ts#L117) |
| `deriveUseDrainLifeWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/drainWand.ts:45](../src/game/items/wands/drainWand.ts#L45) |
| `deriveUseEnchantArmorScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:73](../src/game/items/equipment/equipmentScrolls.ts#L73) |
| `deriveUseEnchantWeaponScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:44](../src/game/items/equipment/equipmentScrolls.ts#L44) |
| `deriveUseFireWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:146](../src/game/items/wands/boltWands.ts#L146) |
| `deriveUseFoodDetectionScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:175](../src/game/items/scrolls/scrolls.ts#L175) |
| `deriveUseFoodState` | 純粋 |  | `GameState` | 公開 | [src/game/items/food.ts:22](../src/game/items/food.ts#L22) |
| `deriveUseHasteMonsterWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:136](../src/game/items/wands/wands.ts#L136) |
| `deriveUseHoldMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:65](../src/game/items/scrolls/scrolls.ts#L65) |
| `deriveUseIdentifyScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/identifyScrolls.ts:60](../src/game/items/scrolls/identifyScrolls.ts#L60) |
| `deriveUseInvisibilityWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:69](../src/game/items/wands/teleportWands.ts#L69) |
| `deriveUseItemState` | 純粋 |  | `GameState` | 公開 | [src/game/items/use.ts:36](../src/game/items/use.ts#L36) |
| `deriveUseLightningWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:164](../src/game/items/wands/boltWands.ts#L164) |
| `deriveUseLightWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/lightWand.ts:13](../src/game/items/wands/lightWand.ts#L13) |
| `deriveUseMagicMissileWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:115](../src/game/items/wands/wands.ts#L115) |
| `deriveUseMappingScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:31](../src/game/items/scrolls/scrolls.ts#L31) |
| `deriveUseNothingWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:172](../src/game/items/wands/wands.ts#L172) |
| `deriveUsePolymorphWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/polymorphWand.ts:16](../src/game/items/wands/polymorphWand.ts#L16) |
| `deriveUsePotionState` | 純粋 |  | `GameState` | 公開 | [src/game/items/potions/potions.ts:74](../src/game/items/potions/potions.ts#L74) |
| `deriveUseProtectArmorScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:98](../src/game/items/equipment/equipmentScrolls.ts#L98) |
| `deriveUseRemoveCurseScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:122](../src/game/items/equipment/equipmentScrolls.ts#L122) |
| `deriveUseScareMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:189](../src/game/items/scrolls/scrolls.ts#L189) |
| `deriveUseSleepScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:93](../src/game/items/scrolls/scrolls.ts#L93) |
| `deriveUseSlowWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:27](../src/game/items/wands/wands.ts#L27) |
| `deriveUseTeleportScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:23](../src/game/items/scrolls/scrolls.ts#L23) |
| `deriveUseTeleportToWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:34](../src/game/items/wands/teleportWands.ts#L34) |
| `deriveUseTeleportWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:14](../src/game/items/wands/teleportWands.ts#L14) |
| `deriveVitalityDrainResult` | 純粋 |  | `VitalityDrainResult` | 公開 | [src/game/enemies/abilities/vitalityDrain.ts:61](../src/game/enemies/abilities/vitalityDrain.ts#L61) |
| `deriveWakeRollsState` | 純粋 |  | `GameState` | ファイル内 | [src/game/enemies/wakeMonster.ts:89](../src/game/enemies/wakeMonster.ts#L89) |
| `deriveWandererTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/wanderer.ts:73](../src/game/turnEnd/wanderer.ts#L73) |
| `deriveWearArmorState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:253](../src/game/nextTurnState.ts#L253) |
| `deriveXerocUnmaskingResult` | 純粋 |  | `XerocUnmaskingResult` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:62](../src/game/enemies/abilities/xerocDisguise.ts#L62) |

### `is` (80)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `isAction` | 純粋 |  | `value is Action` | ファイル内 | [src/game/format/validateReplay.ts:10](../src/game/format/validateReplay.ts#L10) |
| `isAdjacent` | 純粋 |  | `boolean` | 公開 | [src/game/combat/combat.ts:63](../src/game/combat/combat.ts#L63) |
| `isAppearances` | 純粋 |  | `value is ItemAppearances` | 公開 | [src/game/format/appearanceCheck.ts:31](../src/game/format/appearanceCheck.ts#L31) |
| `isArmorItem` | 純粋 |  | `item is ArmorItem` | ファイル内 | [src/bot/equipmentPolicy.ts:12](../src/bot/equipmentPolicy.ts#L12) |
| `isAround` | 純粋 |  | `boolean` | ファイル内 | [src/game/search.ts:15](../src/game/search.ts#L15) |
| `isBoltKind` | 純粋 |  | `boolean` | ファイル内 | [src/game/format/eventPayloads.ts:19](../src/game/format/eventPayloads.ts#L19) |
| `isBooleanValue` | 純粋 |  | `value is boolean` | 公開 | [src/game/format/primitives.ts:31](../src/game/format/primitives.ts#L31) |
| `isConsumableKind` | 純粋 |  | `kind is ConsumableKind` | 公開 | [src/game/items/itemShape.ts:41](../src/game/items/itemShape.ts#L41) |
| `isCorridor` | 純粋 |  | `boolean` | 内側(buildPassageMap) | [src/game/floor/passages.ts:78](../src/game/floor/passages.ts#L78) |
| `isCyclingInPlace` | 純粋 |  | `boolean` | 公開 | [src/bot/memory.ts:98](../src/bot/memory.ts#L98) |
| `isDeathCause` | 純粋 |  | `value is DeathCause` | 公開 | [src/game/format/primitives.ts:49](../src/game/format/primitives.ts#L49) |
| `isDirection` | 純粋 |  | `value is Direction` | ファイル内 | [src/game/format/validateReplay.ts:7](../src/game/format/validateReplay.ts#L7) |
| `isDungeonEvent` | 純粋 |  | `event is DungeonEvent` | 公開 | [src/shell/dungeonEventMessages.ts:76](../src/shell/dungeonEventMessages.ts#L76) |
| `isEnemyKind` | 純粋 |  | `value is EnemyKind` | 公開 | [src/game/format/primitives.ts:40](../src/game/format/primitives.ts#L40) |
| `isEnemyName` | 純粋 |  | `value is EnemyName` | 公開 | [src/game/format/primitives.ts:43](../src/game/format/primitives.ts#L43) |
| `isEquipmentItemKind` | 純粋 |  | `kind is EquipmentItemKind` | 公開 | [src/game/events.ts:186](../src/game/events.ts#L186) |
| `isEquippableItem` | 純粋 |  | `item is EquippableItem` | ファイル内 | [src/game/items/equipment/equipment.ts:14](../src/game/items/equipment/equipment.ts#L14) |
| `isFiniteNumber` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:28](../src/game/format/primitives.ts#L28) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/directions.ts:29](../src/game/directions.ts#L29) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/abilities/dragonFlame.ts:21](../src/game/enemies/abilities/dragonFlame.ts#L21) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/turn/enemyMovement.ts:17](../src/game/enemies/turn/enemyMovement.ts#L17) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/wakeMonster.ts:142](../src/game/enemies/wakeMonster.ts#L142) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/floor/passages.ts:23](../src/game/floor/passages.ts#L23) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/items/wands/boltWands.ts:19](../src/game/items/wands/boltWands.ts#L19) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/nextTurnState.ts:46](../src/game/nextTurnState.ts#L46) |
| `isFloorTile` | 純粋 |  | `boolean` | ファイル内 | [src/bot/pathfinding.ts:12](../src/bot/pathfinding.ts#L12) |
| `isFoodKind` | 純粋 |  | `kind is FoodKind` | 公開 | [src/game/events.ts:150](../src/game/events.ts#L150) |
| `isFoodTile` | 純粋 |  | `boolean` | ファイル内 | [src/bot/goals.ts:38](../src/bot/goals.ts#L38) |
| `isFullWidthInput` | 純粋 |  | `boolean` | 公開 | [src/game/keymap.ts:106](../src/game/keymap.ts#L106) |
| `isGameEvent` | 純粋 |  | `value is GameEvent` | 公開 | [src/game/format/eventPayloads.ts:144](../src/game/format/eventPayloads.ts#L144) |
| `isGoalStillValid` | 純粋 |  | `boolean` | 公開 | [src/bot/goals.ts:101](../src/bot/goals.ts#L101) |
| `isGreedy` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/wakeMonster.ts:44](../src/game/enemies/wakeMonster.ts#L44) |
| `isHeldByFlytrap` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/abilities/flytrapHold.ts:61](../src/game/enemies/abilities/flytrapHold.ts#L61) |
| `isIdentifyScrollKind` | 純粋 |  | `kind is IdentifyScrollKind` | 公開 | [src/game/items/scrolls/identifyScrolls.ts:25](../src/game/items/scrolls/identifyScrolls.ts#L25) |
| `isIndexRecord` | 純粋 |  | `boolean` | ファイル内 | [src/game/format/appearanceCheck.ts:20](../src/game/format/appearanceCheck.ts#L20) |
| `isInPlayerMaze` | 純粋 |  | `boolean` | ファイル内 | [src/game/vision.ts:108](../src/game/vision.ts#L108) |
| `isInRoom` | 純粋 |  | `boolean` | 内側(deriveUseLightWandState) | [src/game/items/wands/lightWand.ts:35](../src/game/items/wands/lightWand.ts#L35) |
| `isInsideRoom` | 純粋 |  | `boolean` | 公開 | [src/game/floor/spawnPool.ts:41](../src/game/floor/spawnPool.ts#L41) |
| `isInsideRoom` | 純粋 |  | `boolean` | ファイル内 | [src/game/floor/terrain/hiddenTiles.ts:7](../src/game/floor/terrain/hiddenTiles.ts#L7) |
| `isInteger` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:19](../src/game/format/primitives.ts#L19) |
| `isInThisRoom` | 純粋 |  | `boolean` | 内側(drawRoomContents) | [src/game/floor/rooms.ts:64](../src/game/floor/rooms.ts#L64) |
| `isItemEventPayload` | 純粋 |  | `boolean` | 公開 | [src/game/format/itemEventPayloads.ts:28](../src/game/format/itemEventPayloads.ts#L28) |
| `isItemKind` | 純粋 |  | `value is ItemKind` | 公開 | [src/game/format/primitives.ts:46](../src/game/format/primitives.ts#L46) |
| `isLootTile` | 純粋 |  | `boolean` | ファイル内 | [src/bot/goals.ts:23](../src/bot/goals.ts#L23) |
| `isMagicFloorItem` | 純粋 |  | `boolean` | ファイル内 | [src/game/items/potions/magicDetection.ts:8](../src/game/items/potions/magicDetection.ts#L8) |
| `isMagicItem` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/abilities/enemyFlee.ts:33](../src/game/enemies/abilities/enemyFlee.ts#L33) |
| `isNextToSecret` | 純粋 |  | `boolean` | 内側(decideSecretSearch) | [src/bot/goals.ts:121](../src/bot/goals.ts#L121) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/gameNames.ts:158](../src/shell/gameNames.ts#L158) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/ranking/rankingText.ts:21](../src/shell/ranking/rankingText.ts#L21) |
| `isNonNegativeInteger` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:25](../src/game/format/primitives.ts#L25) |
| `isNotBlacklisted` | 純粋 |  | `boolean` | 内側(chooseGoal) | [src/bot/goals.ts:73](../src/bot/goals.ts#L73) |
| `isOf` | 純粋 |  | `kind is Kind` | ファイル内 | [src/shell/appearanceNames.ts:67](../src/shell/appearanceNames.ts#L67) |
| `isOneOf` | 純粋 |  | `value is Member` | 公開 | [src/game/format/primitives.ts:35](../src/game/format/primitives.ts#L35) |
| `isOutside` | 純粋 |  | `boolean` | 内側(findRoomExits) | [src/game/floor/passages.ts:35](../src/game/floor/passages.ts#L35) |
| `isPassage` | 純粋 |  | `boolean` | 内側(rollPassageEnd) | [src/game/floor/terrain/levelPassages.ts:42](../src/game/floor/terrain/levelPassages.ts#L42) |
| `isPlainRingFloorItem` | 純粋 |  | `item is FloorItemOf<PlainRingKind>` | ファイル内 | [src/game/items/itemShape.ts:102](../src/game/items/itemShape.ts#L102) |
| `isPlainRingHeldItem` | 純粋 |  | `item is HeldItemOf<PlainRingKind>` | ファイル内 | [src/game/items/itemShape.ts:82](../src/game/items/itemShape.ts#L82) |
| `isPlainRingKind` | 純粋 |  | `kind is PlainRingKind` | 公開 | [src/game/items/itemShape.ts:27](../src/game/items/itemShape.ts#L27) |
| `isPositiveInteger` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:22](../src/game/format/primitives.ts#L22) |
| `isPotionOrScrollKind` | 純粋 |  | `kind is PotionKind \| ScrollKind` | ファイル内 | [src/game/items/identification.ts:92](../src/game/items/identification.ts#L92) |
| `isRecord` | 純粋 |  | `value is Record<string, unknown>` | 公開 | [src/game/format/primitives.ts:15](../src/game/format/primitives.ts#L15) |
| `isRingItem` | 純粋 |  | `item is RingItem` | ファイル内 | [src/bot/equipmentPolicy.ts:14](../src/bot/equipmentPolicy.ts#L14) |
| `isRingKind` | 純粋 |  | `kind is RingKind` | 公開 | [src/game/events.ts:154](../src/game/events.ts#L154) |
| `isSameArea` | 純粋 |  | `boolean` | 公開 | [src/game/floor/passages.ts:131](../src/game/floor/passages.ts#L131) |
| `isScareTile` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/turn/enemyMovement.ts:24](../src/game/enemies/turn/enemyMovement.ts#L24) |
| `isSized` | 純粋 |  | `boolean` | 内側(findMisplacedField) | [src/game/format/crossFieldChecks.ts:9](../src/game/format/crossFieldChecks.ts#L9) |
| `isStackableWeaponKind` | 純粋 |  | `boolean` | 公開 | [src/game/items/equipment/equipmentKinds.ts:95](../src/game/items/equipment/equipmentKinds.ts#L95) |
| `isStrengthSustained` | 純粋 |  | `boolean` | 公開 | [src/game/combat/strength.ts:75](../src/game/combat/strength.ts#L75) |
| `isTrapKind` | 純粋 |  | `value is TrapKind` | 公開 | [src/game/format/primitives.ts:53](../src/game/format/primitives.ts#L53) |
| `isTurnOver` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/turn/enemySpeed.ts:11](../src/game/enemies/turn/enemySpeed.ts#L11) |
| `isValuedRingFloorItem` | 純粋 |  | `item is FloorItemOf<ValuedRingKind>` | ファイル内 | [src/game/items/itemShape.ts:99](../src/game/items/itemShape.ts#L99) |
| `isValuedRingHeldItem` | 純粋 |  | `item is HeldItemOf<ValuedRingKind>` | ファイル内 | [src/game/items/itemShape.ts:79](../src/game/items/itemShape.ts#L79) |
| `isValuedRingKind` | 純粋 |  | `kind is ValuedRingKind` | 公開 | [src/game/events.ts:170](../src/game/events.ts#L170) |
| `isWandFloorItem` | 純粋 |  | `item is FloorItemOf<WandKind>` | ファイル内 | [src/game/items/itemShape.ts:97](../src/game/items/itemShape.ts#L97) |
| `isWandHeldItem` | 純粋 |  | `item is HeldItemOf<WandKind>` | ファイル内 | [src/game/items/itemShape.ts:77](../src/game/items/itemShape.ts#L77) |
| `isWandKind` | 純粋 |  | `kind is WandKind` | 公開 | [src/game/events.ts:213](../src/game/events.ts#L213) |
| `isWeaponItem` | 純粋 |  | `item is WeaponItem` | ファイル内 | [src/bot/equipmentPolicy.ts:10](../src/bot/equipmentPolicy.ts#L10) |
| `isWithinReach` | 純粋 |  | `boolean` | 公開 | [src/game/directions.ts:51](../src/game/directions.ts#L51) |
| `isWornRing` | 純粋 |  | `item is RingItem` | ファイル内 | [src/game/items/rings/rings.ts:15](../src/game/items/rings/rings.ts#L15) |
| `isXerocUnmasked` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:39](../src/game/enemies/abilities/xerocDisguise.ts#L39) |

### `build` (38)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `buildArenaColumns` | 純粋 |  | `number[][]` | 公開 | [src/game/columns.ts:4](../src/game/columns.ts#L4) |
| `buildArenaGameState` | 純粋 |  | `GameState` | 公開 | [src/game/initialState.ts:100](../src/game/initialState.ts#L100) |
| `buildBanner` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/gameEnd/victoryPages.tsx:32](../src/shell/screens/gameEnd/victoryPages.tsx#L32) |
| `buildCatalogHtml` | 純粋 |  | `string` | 公開 | [src/shell/catalog/catalogHtml.ts:74](../src/shell/catalog/catalogHtml.ts#L74) |
| `buildCatalogMarkdown` | 純粋 |  | `string` | 公開 | [src/shell/catalog/catalog.ts:127](../src/shell/catalog/catalog.ts#L127) |
| `buildCatalogPages` | 純粋 |  | `readonly CatalogPage[]` | 公開 | [src/shell/screens/textPages/catalogPages.ts:100](../src/shell/screens/textPages/catalogPages.ts#L100) |
| `buildCatalogSections` | 純粋 |  | `readonly CatalogSection[]` | 公開 | [src/shell/catalog/catalogEntries.ts:103](../src/shell/catalog/catalogEntries.ts#L103) |
| `buildCliPlatform` | 純粋 |  | `Platform` | 公開 | [src/shell/screens/cliPlatform.ts:28](../src/shell/screens/cliPlatform.ts#L28) |
| `buildDungeonGameState` | 純粋 |  | `GameState` | 公開 | [src/game/initialState.ts:151](../src/game/initialState.ts#L151) |
| `buildEmptyColumns` | 純粋 |  | `number[][]` | 公開 | [src/game/columns.ts:11](../src/game/columns.ts#L11) |
| `buildEnemySection` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:72](../src/shell/catalog/catalog.ts#L72) |
| `buildEquipmentSection` | 純粋 |  | `string` | 公開 | [src/shell/catalog/equipmentSection.ts:49](../src/shell/catalog/equipmentSection.ts#L49) |
| `buildEventLog` | 純粋 |  | `readonly GameEvent[]` | 公開 | [src/game/events.ts:955](../src/game/events.ts#L955) |
| `buildFloorItem` | 純粋 |  | `Item` | 公開 | [src/game/items/inventory/heldItemFactory.ts:52](../src/game/items/inventory/heldItemFactory.ts#L52) |
| `buildFloorLayout` | 純粋 |  | `FloorLayout` | 公開 | [src/game/floor/layout.ts:70](../src/game/floor/layout.ts#L70) |
| `buildFloorRing` | 純粋 |  | `Item` | 公開 | [src/game/items/identityRolls.ts:64](../src/game/items/identityRolls.ts#L64) |
| `buildFrameGrid` | 純粋 |  | `Cell[][]` | 公開 | [src/game/emoji/frame.ts:94](../src/game/emoji/frame.ts#L94) |
| `buildGroundRow` | 純粋 |  | `string` | 公開 | [src/shell/screens/gameEnd/tombstone.ts:83](../src/shell/screens/gameEnd/tombstone.ts#L83) |
| `buildItemSection` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:90](../src/shell/catalog/catalog.ts#L90) |
| `buildLicensePages` | 純粋 |  | `readonly (readonly PageLine[])[]` | 公開 | [src/shell/screens/textPages/licensePages.ts:26](../src/shell/screens/textPages/licensePages.ts#L26) |
| `buildManualPages` | 純粋 |  | `readonly (readonly PageLine[])[]` | 公開 | [src/shell/screens/textPages/manualPages.ts:66](../src/shell/screens/textPages/manualPages.ts#L66) |
| `buildPassageMap` | 純粋 |  | `PassageMap` | 公開 | [src/game/floor/passages.ts:75](../src/game/floor/passages.ts#L75) |
| `buildProgressSignature` | 純粋 |  | `string` | ファイル内 | [src/bot/memory.ts:45](../src/bot/memory.ts#L45) |
| `buildRankingContent` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingFormat.ts:25](../src/shell/ranking/rankingFormat.ts#L25) |
| `buildRankingEntry` | 純粋 |  | `RankingEntry \| undefined` | 公開 | [src/shell/ranking/ranking.ts:52](../src/shell/ranking/ranking.ts#L52) |
| `buildReplayFileContent` | 純粋 |  | `string` | 公開 | [src/game/format/replayFormat.ts:15](../src/game/format/replayFormat.ts#L15) |
| `buildReplayGameState` | 純粋 |  | `GameState` | 公開 | [src/game/format/replay.ts:25](../src/game/format/replay.ts#L25) |
| `buildSaveFileContent` | 純粋 |  | `string` | 公開 | [src/game/format/saveFormat.ts:15](../src/game/format/saveFormat.ts#L15) |
| `buildSectionPages` | 純粋 |  | `readonly CatalogPage[]` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:73](../src/shell/screens/textPages/catalogPages.ts#L73) |
| `buildSetupScreen` | 純粋 |  | `Screen` | 公開 | [src/shell/screens/setupSteps.ts:43](../src/shell/screens/setupSteps.ts#L43) |
| `buildSpawnedEnemy` | 純粋 |  | `Enemy` | 公開 | [src/game/floor/enemies.ts:92](../src/game/floor/enemies.ts#L92) |
| `buildStartingInventory` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/startingInventory.ts:10](../src/game/items/startingInventory.ts#L10) |
| `buildTextPages` | 純粋 |  | `TextPages` | 公開 | [src/shell/screens/textPages/textPages.ts:30](../src/shell/screens/textPages/textPages.ts#L30) |
| `buildTitleLogoRows` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/titleLogo.ts:86](../src/shell/screens/titleLogo.ts#L86) |
| `buildTombstoneRows` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/gameEnd/tombstone.ts:66](../src/shell/screens/gameEnd/tombstone.ts#L66) |
| `buildTrapSection` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:110](../src/shell/catalog/catalog.ts#L110) |
| `buildTurnLogEntry` | 純粋 |  | `TurnLogEntry` | 公開 | [src/bot/log.ts:32](../src/bot/log.ts#L32) |
| `buildUnexploredColumns` | 純粋 |  | `boolean[][]` | 公開 | [src/game/columns.ts:19](../src/game/columns.ts#L19) |

### `format` (36)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `formatAppearanceName` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/appearanceNames.ts:77](../src/shell/appearanceNames.ts#L77) |
| `formatArmorNote` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/equipmentSection.ts:30](../src/shell/catalog/equipmentSection.ts#L30) |
| `formatAttacks` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:60](../src/shell/catalog/catalog.ts#L60) |
| `formatBlocks` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/catalog/catalogHtml.ts:44](../src/shell/catalog/catalogHtml.ts#L44) |
| `formatDeathMessage` | 純粋 |  | `string` | 公開 | [src/shell/gameNames.ts:164](../src/shell/gameNames.ts#L164) |
| `formatDeathPhrase` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingText.ts:27](../src/shell/ranking/rankingText.ts#L27) |
| `formatDice` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/equipmentSection.ts:19](../src/shell/catalog/equipmentSection.ts#L19) |
| `formatDungeonEvent` | 純粋 |  | `string` | 公開 | [src/shell/dungeonEventMessages.ts:84](../src/shell/dungeonEventMessages.ts#L84) |
| `formatEnemyName` | 純粋 |  | `string` | 公開 | [src/shell/gameNames.ts:47](../src/shell/gameNames.ts#L47) |
| `formatEvent` | 純粋 |  | `string` | 公開 | [src/shell/eventMessages.ts:23](../src/shell/eventMessages.ts#L23) |
| `formatFloorRange` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:65](../src/shell/catalog/catalog.ts#L65) |
| `formatGlyphForTerminal` | 純粋 |  | `string` | 公開 | [src/renderer/terminalProfile.ts:42](../src/renderer/terminalProfile.ts#L42) |
| `formatHeldItemLabel` | 純粋 |  | `string` | 公開 | [src/shell/inventoryLabels.ts:34](../src/shell/inventoryLabels.ts#L34) |
| `formatInline` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:18](../src/shell/catalog/catalogHtml.ts#L18) |
| `formatInventoryTitle` | 純粋 |  | `string` | 公開 | [src/shell/inventoryLabels.ts:16](../src/shell/inventoryLabels.ts#L16) |
| `formatItemDisplayName` | 純粋 |  | `string` | 公開 | [src/shell/gameNames.ts:176](../src/shell/gameNames.ts#L176) |
| `formatItemUseEvent` | 純粋 |  | `string` | 公開 | [src/shell/itemEventMessages.ts:93](../src/shell/itemEventMessages.ts#L93) |
| `formatItemVerbPrompt` | 純粋 |  | `string` | 公開 | [src/shell/inventoryLabels.ts:87](../src/shell/inventoryLabels.ts#L87) |
| `formatNavigation` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:63](../src/shell/catalog/catalogHtml.ts#L63) |
| `formatPageLabel` | 純粋 |  | `string \| undefined` | ファイル内 | [src/shell/screens/textPages/textPageView.tsx:29](../src/shell/screens/textPages/textPageView.tsx#L29) |
| `formatPlayerStrength` | 純粋 |  | `string` | 公開 | [src/shell/inventoryLabels.ts:24](../src/shell/inventoryLabels.ts#L24) |
| `formatRankingHeader` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingText.ts:61](../src/shell/ranking/rankingText.ts#L61) |
| `formatRankingLine` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingText.ts:70](../src/shell/ranking/rankingText.ts#L70) |
| `formatRow` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/textPages/manualPages.ts:62](../src/shell/screens/textPages/manualPages.ts#L62) |
| `formatRunEnd` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingText.ts:37](../src/shell/ranking/rankingText.ts#L37) |
| `formatSaleLine` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/gameEnd/victoryPages.tsx:62](../src/shell/screens/gameEnd/victoryPages.tsx#L62) |
| `formatScoreSummary` | 純粋 |  | `string` | 公開 | [src/shell/messages.ts:6](../src/shell/messages.ts#L6) |
| `formatSectionLine` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/textPages/textPage.tsx:80](../src/shell/screens/textPages/textPage.tsx#L80) |
| `formatSeedNotice` | 純粋 |  | `string` | 公開 | [src/shell/systemMessages.ts:26](../src/shell/systemMessages.ts#L26) |
| `formatSignedBonus` | 純粋 |  | `string` | 公開 | [src/shell/inventoryLabels.ts:20](../src/shell/inventoryLabels.ts#L20) |
| `formatSpawn` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:46](../src/shell/catalog/catalog.ts#L46) |
| `formatSpawnShare` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/equipmentSection.ts:22](../src/shell/catalog/equipmentSection.ts#L22) |
| `formatStairsHint` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/systemMessages.ts:51](../src/shell/systemMessages.ts#L51) |
| `formatTable` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:27](../src/shell/catalog/catalogHtml.ts#L27) |
| `formatTasteText` | 純粋 |  | `string` | ファイル内 | [src/shell/itemEventMessages.ts:37](../src/shell/itemEventMessages.ts#L37) |
| `formatUnidentifiedName` | 純粋 |  | `string` | 公開 | [src/shell/appearanceNames.ts:110](../src/shell/appearanceNames.ts#L110) |

### `find` (35)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `findAdjacentEnemyDirection` | 純粋 |  | `Direction \| undefined` | 公開 | [src/bot/combatPolicy.ts:120](../src/bot/combatPolicy.ts#L120) |
| `findArea` | 純粋 |  | `Area \| undefined` | 公開 | [src/game/floor/passages.ts:117](../src/game/floor/passages.ts#L117) |
| `findAreaExits` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/passages.ts:148](../src/game/floor/passages.ts#L148) |
| `findArmorWearOutcome` | 純粋 |  | `ArmorWearOutcome \| undefined` | 公開 | [src/game/items/equipment/equipment.ts:108](../src/game/items/equipment/equipment.ts#L108) |
| `findCatalogSectionStarts` | 純粋 |  | `readonly number[]` | 公開 | [src/shell/screens/textPages/catalogPages.ts:105](../src/shell/screens/textPages/catalogPages.ts#L105) |
| `findChaseTarget` | 純粋 |  | `Position` | ファイル内 | [src/game/enemies/turn/enemyMovement.ts:40](../src/game/enemies/turn/enemyMovement.ts#L40) |
| `findClearThrowDirection` | 純粋 |  | `Direction \| undefined` | ファイル内 | [src/bot/combatPolicy.ts:24](../src/bot/combatPolicy.ts#L24) |
| `findDeathCause` | 純粋 |  | `DeathCause \| undefined` | ファイル内 | [src/shell/ranking/ranking.ts:29](../src/shell/ranking/ranking.ts#L29) |
| `findDirection` | 純粋 |  | `Direction \| undefined` | ファイル内 | [src/bot/policy.ts:27](../src/bot/policy.ts#L27) |
| `findDoorCorridor` | 純粋 |  | `number \| undefined` | 公開 | [src/game/floor/passages.ts:162](../src/game/floor/passages.ts#L162) |
| `findDrainees` | 純粋 |  | `readonly Enemy[]` | ファイル内 | [src/game/items/wands/drainWand.ts:19](../src/game/items/wands/drainWand.ts#L19) |
| `findDropTile` | 純粋 |  | `Position \| undefined` | ファイル内 | [src/game/enemies/enemyPack.ts:59](../src/game/enemies/enemyPack.ts#L59) |
| `findEnemyAt` | 純粋 |  | `Enemy \| undefined` | ファイル内 | [src/game/nextTurnState.ts:38](../src/game/nextTurnState.ts#L38) |
| `findEquippedArmor` | 純粋 |  | `ArmorItem \| undefined` | ファイル内 | [src/game/items/equipment/equipmentScrolls.ts:23](../src/game/items/equipment/equipmentScrolls.ts#L23) |
| `findEquippedArmor` | 純粋 |  | `ArmorItem \| undefined` | 公開 | [src/game/items/equipment/equipmentStats.ts:15](../src/game/items/equipment/equipmentStats.ts#L15) |
| `findEquippedWeapon` | 純粋 |  | `WeaponItem \| undefined` | ファイル内 | [src/game/items/equipment/equipmentScrolls.ts:18](../src/game/items/equipment/equipmentScrolls.ts#L18) |
| `findEquippedWeapon` | 純粋 |  | `WeaponItem \| undefined` | 公開 | [src/game/items/equipment/equipmentStats.ts:22](../src/game/items/equipment/equipmentStats.ts#L22) |
| `findHeld` | 純粋 |  | `HeldItem \| undefined` | ファイル内 | [src/bot/itemUsePolicy.ts:30](../src/bot/itemUsePolicy.ts#L30) |
| `findHoldingFlytrap` | 純粋 |  | `Enemy \| undefined` | ファイル内 | [src/game/nextTurnState.ts:54](../src/game/nextTurnState.ts#L54) |
| `findItemGoal` | 純粋 |  | `Position \| undefined` | 公開 | [src/game/enemies/enemyPack.ts:105](../src/game/enemies/enemyPack.ts#L105) |
| `findMisplacedField` | 純粋 |  | `string \| undefined` | 公開 | [src/game/format/crossFieldChecks.ts:8](../src/game/format/crossFieldChecks.ts#L8) |
| `findNearestReachableTarget` | 純粋 |  | `ReachableTarget \| undefined` | 公開 | [src/bot/pathfinding.ts:29](../src/bot/pathfinding.ts#L29) |
| `findNearestVisibleEnemy` | 純粋 |  | `Enemy \| undefined` | 公開 | [src/game/vision.ts:123](../src/game/vision.ts#L123) |
| `findOtherEquipped` | 純粋 |  | `EquippableItem \| undefined` | ファイル内 | [src/game/items/equipment/equipment.ts:18](../src/game/items/equipment/equipment.ts#L18) |
| `findPlayerRoom` | 純粋 |  | `DungeonRoom \| undefined` | 公開 | [src/game/vision.ts:19](../src/game/vision.ts#L19) |
| `findRoomAt` | 純粋 |  | `DungeonRoom \| undefined` | 公開 | [src/game/vision.ts:6](../src/game/vision.ts#L6) |
| `findRoomDoors` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/passages.ts:65](../src/game/floor/passages.ts#L65) |
| `findRoomExits` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/passages.ts:31](../src/game/floor/passages.ts#L31) |
| `findSectionIndex` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/screen.ts:54](../src/shell/screens/screen.ts#L54) |
| `findSharedFields` | 純粋 |  | `ReadonlySet<string>` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:41](../src/shell/screens/textPages/catalogPages.ts#L41) |
| `findStackTarget` | 純粋 |  | `Extract<HeldItem, { kind: "weapon" }> \| undefined` | 公開 | [src/game/items/inventory/inventory.ts:10](../src/game/items/inventory/inventory.ts#L10) |
| `findStairsRefusal` | 純粋 |  | `StairsRefusal \| undefined` | 公開 | [src/game/floor/transitions.ts:73](../src/game/floor/transitions.ts#L73) |
| `findVisibleEnemies` | 純粋 |  | `readonly Enemy[]` | 公開 | [src/game/vision.ts:93](../src/game/vision.ts#L93) |
| `findWornAddStrengthBonuses` | 純粋 |  | `readonly number[]` | 公開 | [src/game/combat/strength.ts:81](../src/game/combat/strength.ts#L81) |
| `findWornRings` | 純粋 |  | `readonly RingItem[]` | 公開 | [src/game/items/rings/rings.ts:22](../src/game/items/rings/rings.ts#L22) |

### `calculate` (34)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `calculateArmorClass` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:91](../src/game/items/equipment/equipmentStats.ts#L91) |
| `calculateArrowTrapHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:65](../src/game/combat/hitChance.ts#L65) |
| `calculateCategoryTotalWeight` | 純粋 |  | `number` | 公開 | [src/game/floor/spawnTable.ts:149](../src/game/floor/spawnTable.ts#L149) |
| `calculateCellSize` | 純粋 |  | `CellSize` | ファイル内 | [src/game/floor/terrain/levelRooms.ts:49](../src/game/floor/terrain/levelRooms.ts#L49) |
| `calculateCharacterWidth` | 純粋 |  | `number` | 公開 | [src/shell/screens/textPages/pagination.ts:32](../src/shell/screens/textPages/pagination.ts#L32) |
| `calculateDartTrapHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:76](../src/game/combat/hitChance.ts#L76) |
| `calculateEnemyExperienceReward` | 純粋 |  | `number` | 公開 | [src/game/enemies/enemyStats.ts:134](../src/game/enemies/enemyStats.ts#L134) |
| `calculateEnemyFloorRange` | 純粋 |  | `{ readonly firstFloor: number; readonly lastFloor: number \| undefined }` | 公開 | [src/game/floor/enemies.ts:70](../src/game/floor/enemies.ts#L70) |
| `calculateEnemyHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:93](../src/game/combat/hitChance.ts#L93) |
| `calculateEnemyLevelBonus` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:196](../src/game/balance.ts#L196) |
| `calculateFits` | 純粋 |  | `boolean` | 公開 | [src/shell/screens/terminalFit.tsx:22](../src/shell/screens/terminalFit.tsx#L22) |
| `calculateFlatWorth` | 純粋 |  | `number` | ファイル内 | [src/game/items/itemWorth.ts:108](../src/game/items/itemWorth.ts#L108) |
| `calculateGoldAmountMax` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:259](../src/game/balance.ts#L259) |
| `calculateHitChancePercent` | 純粋 |  | `number` | ファイル内 | [src/game/combat/hitChance.ts:26](../src/game/combat/hitChance.ts#L26) |
| `calculateItemDrawSharePercent` | 純粋 |  | `number` | 公開 | [src/game/floor/spawnTable.ts:117](../src/game/floor/spawnTable.ts#L117) |
| `calculateItemWorth` | 純粋 |  | `number` | 公開 | [src/game/items/itemWorth.ts:135](../src/game/items/itemWorth.ts#L135) |
| `calculateMagicSaveChancePercent` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:72](../src/game/balance.ts#L72) |
| `calculatePlayerArmorClass` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:95](../src/game/items/equipment/equipmentStats.ts#L95) |
| `calculatePlayerDamageBonus` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:44](../src/game/items/equipment/equipmentStats.ts#L44) |
| `calculatePlayerDamageDice` | 純粋 |  | `DamageDice` | 公開 | [src/game/items/equipment/equipmentStats.ts:30](../src/game/items/equipment/equipmentStats.ts#L30) |
| `calculatePlayerDefense` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:107](../src/game/items/equipment/equipmentStats.ts#L107) |
| `calculatePlayerHitBonus` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:73](../src/game/items/equipment/equipmentStats.ts#L73) |
| `calculatePlayerHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:41](../src/game/combat/hitChance.ts#L41) |
| `calculatePlayerMagicSaveChancePercent` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:76](../src/game/balance.ts#L76) |
| `calculatePlayerStrengthBonus` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:49](../src/game/items/equipment/equipmentStats.ts#L49) |
| `calculatePoisonSaveChancePercent` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:82](../src/game/balance.ts#L82) |
| `calculateRestoredStrength` | 純粋 |  | `number` | 公開 | [src/game/combat/strength.ts:120](../src/game/combat/strength.ts#L120) |
| `calculateRingMeleeDamageBonus` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:83](../src/game/items/equipment/equipmentStats.ts#L83) |
| `calculateSaveChancePercent` | 純粋 |  | `number` | ファイル内 | [src/game/balance.ts:65](../src/game/balance.ts#L65) |
| `calculateScore` | 純粋 |  | `number` | 公開 | [src/game/score.ts:38](../src/game/score.ts#L38) |
| `calculateStrengthDamageBonus` | 純粋 |  | `number` | 公開 | [src/game/combat/strength.ts:31](../src/game/combat/strength.ts#L31) |
| `calculateStrengthHitBonus` | 純粋 |  | `number` | 公開 | [src/game/combat/strength.ts:27](../src/game/combat/strength.ts#L27) |
| `calculateTextWidth` | 純粋 |  | `number` | 公開 | [src/shell/screens/textPages/pagination.ts:35](../src/shell/screens/textPages/pagination.ts#L35) |
| `calculateThrowHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:53](../src/game/combat/hitChance.ts#L53) |

### `draw` (30)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `drawItem` | 外側を書き換え | floorsWithoutFood, nextItemId | `Item` | 内側(drawTreasureRoom) | [src/game/floor/treasureRoom.ts:72](../src/game/floor/treasureRoom.ts#L72) |
| `drawDistinct` | 純粋 |  | `Record<Kind, number>` | ファイル内 | [src/game/items/appearances.ts:47](../src/game/items/appearances.ts#L47) |
| `drawEnemyKindForFloor` | 純粋 |  | `EnemyKind` | 公開 | [src/game/floor/enemies.ts:51](../src/game/floor/enemies.ts#L51) |
| `drawEnemyKindOnce` | 純粋 |  | `EnemyKind` | ファイル内 | [src/game/floor/enemies.ts:28](../src/game/floor/enemies.ts#L28) |
| `drawFloorItems` | 純粋 |  | `FloorItems` | 公開 | [src/game/floor/items.ts:60](../src/game/floor/items.ts#L60) |
| `drawFloorTraps` | 純粋 |  | `readonly Trap[]` | 公開 | [src/game/floor/traps.ts:17](../src/game/floor/traps.ts#L17) |
| `drawGoldAmount` | 純粋 |  | `number` | 公開 | [src/game/floor/rooms.ts:29](../src/game/floor/rooms.ts#L29) |
| `drawGoneCells` | 純粋 |  | `ReadonlySet<number>` | ファイル内 | [src/game/floor/terrain/levelRooms.ts:55](../src/game/floor/terrain/levelRooms.ts#L55) |
| `drawHiddenTiles` | 純粋 |  | `readonly HiddenTile[]` | 公開 | [src/game/floor/terrain/hiddenTiles.ts:25](../src/game/floor/terrain/hiddenTiles.ts#L25) |
| `drawItemKind` | 純粋 |  | `ItemKind` | 公開 | [src/game/floor/items.ts:33](../src/game/floor/items.ts#L33) |
| `drawLandingTile` | 純粋 |  | `Position \| undefined` | ファイル内 | [src/game/items/missileLanding.ts:17](../src/game/items/missileLanding.ts#L17) |
| `drawLevelPassages` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/terrain/levelPassages.ts:137](../src/game/floor/terrain/levelPassages.ts#L137) |
| `drawLevelRooms` | 純粋 |  | `readonly PlannedRoom[]` | 公開 | [src/game/floor/terrain/levelRooms.ts:136](../src/game/floor/terrain/levelRooms.ts#L136) |
| `drawLevelTerrain` | 純粋 |  | `LevelTerrain` | 公開 | [src/game/floor/terrain/levelTerrain.ts:18](../src/game/floor/terrain/levelTerrain.ts#L18) |
| `drawMaterials` | 純粋 |  | `Record<WandKind, number>` | ファイル内 | [src/game/items/appearances.ts:74](../src/game/items/appearances.ts#L74) |
| `drawMazeInCell` | 純粋 |  | `PlannedRoom` | ファイル内 | [src/game/floor/terrain/levelRooms.ts:71](../src/game/floor/terrain/levelRooms.ts#L71) |
| `drawPassage` | 純粋 |  | `readonly Position[]` | ファイル内 | [src/game/floor/terrain/levelPassages.ts:65](../src/game/floor/terrain/levelPassages.ts#L65) |
| `drawPlayerStart` | 純粋 |  | `Position` | 公開 | [src/game/floor/spawnPool.ts:110](../src/game/floor/spawnPool.ts#L110) |
| `drawRequiredTile` | 純粋 |  | `Position` | 内側(buildFloorLayout) | [src/game/floor/layout.ts:125](../src/game/floor/layout.ts#L125) |
| `drawRoomContents` | 純粋 |  | `RoomContents` | 公開 | [src/game/floor/rooms.ts:50](../src/game/floor/rooms.ts#L50) |
| `drawRoomFloorTile` | 純粋 |  | `Position \| undefined` | 公開 | [src/game/floor/spawnPool.ts:58](../src/game/floor/spawnPool.ts#L58) |
| `drawRoomInCell` | 純粋 |  | `PlannedRoom` | ファイル内 | [src/game/floor/terrain/levelRooms.ts:92](../src/game/floor/terrain/levelRooms.ts#L92) |
| `drawSpawnTile` | 純粋 |  | `Position` | 公開 | [src/game/floor/spawnPool.ts:8](../src/game/floor/spawnPool.ts#L8) |
| `drawSpawnTileWhere` | 純粋 |  | `Position \| undefined` | 公開 | [src/game/floor/spawnPool.ts:20](../src/game/floor/spawnPool.ts#L20) |
| `drawTile` | 純粋 |  | `Position \| undefined` | 内側(buildFloorLayout) | [src/game/floor/layout.ts:123](../src/game/floor/layout.ts#L123) |
| `drawTitle` | 純粋 |  | `readonly (readonly number[])[]` | ファイル内 | [src/game/items/appearances.ts:66](../src/game/items/appearances.ts#L66) |
| `drawTreasureRoom` | 純粋 |  | `TreasureRoom` | 公開 | [src/game/floor/treasureRoom.ts:38](../src/game/floor/treasureRoom.ts#L38) |
| `drawWandererDelay` | 純粋 |  | `number` | 公開 | [src/game/turnEnd/wanderer.ts:17](../src/game/turnEnd/wanderer.ts#L17) |
| `drawWeightedKind` | 純粋 |  | `Kind` | 公開 | [src/game/items/identityRolls.ts:15](../src/game/items/identityRolls.ts#L15) |
| `drawXerocDisguise` | 純粋 |  | `XerocDisguise` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:28](../src/game/enemies/abilities/xerocDisguise.ts#L28) |

### `(コンポーネント名)` (22)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `App` | フック | useApp, useState, useInventoryInteraction, useRanking, useTerminalSize, useInput, useEffect | `-` | 公開 | [src/shell/screens/app.tsx:38](../src/shell/screens/app.tsx#L38) |
| `TitleScreen` | フック | useFrameCount, useSkippedOnInput | `-` | 公開 | [src/shell/screens/titleScreen.tsx:80](../src/shell/screens/titleScreen.tsx#L80) |
| `CatalogCover` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/textPages/textPage.tsx:86](../src/shell/screens/textPages/textPage.tsx#L86) |
| `GameEndView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/gameEnd/gameEndView.tsx:102](../src/shell/screens/gameEnd/gameEndView.tsx#L102) |
| `GameScreen` | 純粋 | JSXを返す | `-` | 公開 | [src/renderer/GameScreen.tsx:15](../src/renderer/GameScreen.tsx#L15) |
| `GameView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/gameView.tsx:57](../src/shell/screens/gameView.tsx#L57) |
| `HeldItemRow` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/inventoryOverlay.tsx:21](../src/shell/inventoryOverlay.tsx#L21) |
| `HeldItemRowList` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/inventoryOverlay.tsx:48](../src/shell/inventoryOverlay.tsx#L48) |
| `HungerStageLabel` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/statusBar.tsx:37](../src/shell/statusBar.tsx#L37) |
| `InputLine` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/setupScreen.tsx:30](../src/shell/screens/setupScreen.tsx#L30) |
| `InventoryOverlay` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/inventoryOverlay.tsx:87](../src/shell/inventoryOverlay.tsx#L87) |
| `MapRow` | 純粋 | JSXを返す | `-` | 公開 | [src/renderer/MapRow.tsx:28](../src/renderer/MapRow.tsx#L28) |
| `QuitNotice` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/gameEnd/gameEndView.tsx:72](../src/shell/screens/gameEnd/gameEndView.tsx#L72) |
| `RankingScreen` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/ranking/rankingScreen.tsx:22](../src/shell/ranking/rankingScreen.tsx#L22) |
| `SalesPage` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/gameEnd/victoryPages.tsx:95](../src/shell/screens/gameEnd/victoryPages.tsx#L95) |
| `ScreenView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/screenView.tsx:73](../src/shell/screens/screenView.tsx#L73) |
| `SetupScreen` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/setupScreen.tsx:46](../src/shell/screens/setupScreen.tsx#L46) |
| `StatusBar` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/statusBar.tsx:125](../src/shell/statusBar.tsx#L125) |
| `TerminalTooSmall` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/terminalFit.tsx:47](../src/shell/screens/terminalFit.tsx#L47) |
| `TextPage` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/textPages/textPage.tsx:39](../src/shell/screens/textPages/textPage.tsx#L39) |
| `Tombstone` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/gameEnd/gameEndView.tsx:41](../src/shell/screens/gameEnd/gameEndView.tsx#L41) |
| `VictoryPage` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/gameEnd/victoryPages.tsx:40](../src/shell/screens/gameEnd/victoryPages.tsx#L40) |

### `to` (22)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `toAction` | 純粋 |  | `Action \| undefined` | 公開 | [src/game/keymap.ts:72](../src/game/keymap.ts#L72) |
| `toCell` | 純粋 |  | `Cell` | ファイル内 | [src/game/emoji/frame.ts:33](../src/game/emoji/frame.ts#L33) |
| `toDirectedAction` | 純粋 |  | `Action` | 公開 | [src/game/inventoryKeymap.ts:87](../src/game/inventoryKeymap.ts#L87) |
| `toDirection` | 純粋 |  | `Direction \| undefined` | 公開 | [src/game/keymap.ts:35](../src/game/keymap.ts#L35) |
| `toEnemyCell` | 純粋 |  | `Cell` | 公開 | [src/game/emoji/enemyCells.ts:76](../src/game/emoji/enemyCells.ts#L76) |
| `toEntry` | 純粋 |  | `CatalogEntry` | ファイル内 | [src/shell/catalog/catalogEntries.ts:38](../src/shell/catalog/catalogEntries.ts#L38) |
| `toEntryBlock` | 純粋 |  | `readonly PageLine[]` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:55](../src/shell/screens/textPages/catalogPages.ts#L55) |
| `toFloorItem` | 純粋 |  | `Item` | ファイル内 | [src/game/items/inventory/drop.ts:13](../src/game/items/inventory/drop.ts#L13) |
| `toHeldItem` | 純粋 |  | `HeldItem` | 公開 | [src/game/items/inventory/heldItemFactory.ts:137](../src/game/items/inventory/heldItemFactory.ts#L137) |
| `toInventoryLetter` | 純粋 |  | `string` | 公開 | [src/game/inventoryKeymap.ts:20](../src/game/inventoryKeymap.ts#L20) |
| `toItemEventPayload` | 純粋 |  | `{ readonly kind: ItemKind; readonly variant?: EquipmentVariant }` | 公開 | [src/game/items/equipment/equipmentKinds.ts:125](../src/game/items/equipment/equipmentKinds.ts#L125) |
| `toItemVerbAction` | 純粋 |  | `Action \| undefined` | 公開 | [src/game/inventoryKeymap.ts:69](../src/game/inventoryKeymap.ts#L69) |
| `toLogLineStyle` | 純粋 |  | `{ readonly color?: string; readonly bold?: boolean }` | ファイル内 | [src/shell/screens/gameView.tsx:21](../src/shell/screens/gameView.tsx#L21) |
| `toOutcome` | 純粋 |  | `RunOutcome \| undefined` | ファイル内 | [src/shell/ranking/ranking.ts:37](../src/shell/ranking/ranking.ts#L37) |
| `toPageStep` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/screen.ts:25](../src/shell/screens/screen.ts#L25) |
| `toParagraphs` | 純粋 |  | `readonly (readonly string[])[]` | ファイル内 | [src/shell/screens/textPages/licensePages.ts:17](../src/shell/screens/textPages/licensePages.ts#L17) |
| `toPlayerCell` | 純粋 |  | `Cell` | ファイル内 | [src/game/emoji/frame.ts:78](../src/game/emoji/frame.ts#L78) |
| `toPulseColor` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/titleScreen.tsx:70](../src/shell/screens/titleScreen.tsx#L70) |
| `toResumedSession` | 純粋 |  | `Session` | 公開 | [src/shell/session.ts:46](../src/shell/session.ts#L46) |
| `toSelectedHeldItem` | 純粋 |  | `HeldItem \| undefined` | 公開 | [src/game/inventoryKeymap.ts:29](../src/game/inventoryKeymap.ts#L29) |
| `toTargetedUseAction` | 純粋 |  | `Action` | 公開 | [src/game/inventoryKeymap.ts:96](../src/game/inventoryKeymap.ts#L96) |
| `toXy` | 純粋 |  | `[number, number]` | 公開 | [src/indexing.ts:19](../src/indexing.ts#L19) |

### `roll` (13)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `rollBelow` | 純粋 |  | `number` | ファイル内 | [src/game/floor/treasureRoom.ts:25](../src/game/floor/treasureRoom.ts#L25) |
| `rollBoltDamage` | 純粋 |  | `{ damage: number; state: GameState }` | ファイル内 | [src/game/items/wands/boltWands.ts:23](../src/game/items/wands/boltWands.ts#L23) |
| `rollDamageDice` | 純粋 |  | `DamageRoll` | 公開 | [src/game/combat/damage.ts:31](../src/game/combat/damage.ts#L31) |
| `rollFlameDamage` | 純粋 |  | `{ readonly damage: number; readonly rng: RngState }` | ファイル内 | [src/game/enemies/abilities/dragonFlame.ts:34](../src/game/enemies/abilities/dragonFlame.ts#L34) |
| `rollFoundBonus` | 純粋 |  | `{ readonly cursed: boolean; readonly bonus: number }` | 公開 | [src/game/items/identityRolls.ts:40](../src/game/items/identityRolls.ts#L40) |
| `rollGoldPileAmount` | 純粋 |  | `{ readonly amount: number; readonly rng: RngState }` | ファイル内 | [src/game/enemies/abilities/enemyFlee.ts:58](../src/game/enemies/abilities/enemyFlee.ts#L58) |
| `rollItemAppearances` | 純粋 |  | `ItemAppearances` | 公開 | [src/game/items/appearances.ts:94](../src/game/items/appearances.ts#L94) |
| `rollPassageEnd` | 純粋 |  | `Point` | ファイル内 | [src/game/floor/terrain/levelPassages.ts:37](../src/game/floor/terrain/levelPassages.ts#L37) |
| `rollPlayerDamage` | 純粋 |  | `DamageRoll` | ファイル内 | [src/game/combat/combat.ts:141](../src/game/combat/combat.ts#L141) |
| `rollRogue` | 純粋 |  | `number` | 公開 | [src/game/floor/terrain/levelRooms.ts:40](../src/game/floor/terrain/levelRooms.ts#L40) |
| `rollToHit` | 純粋 |  | `HitRoll` | 公開 | [src/game/combat/damage.ts:20](../src/game/combat/damage.ts#L20) |
| `rollTrapDamage` | 純粋 |  | `{ readonly damage: number; readonly rng: RngState }` | ファイル内 | [src/game/traps/trapTrigger.ts:21](../src/game/traps/trapTrigger.ts#L21) |
| `rollWake` | 純粋 |  | `WakeRoll` | ファイル内 | [src/game/enemies/wakeMonster.ts:56](../src/game/enemies/wakeMonster.ts#L56) |

### `get` (11)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `getUniform` | 外側を書き換え | state | `number` | 内側(createRng) | [src/rng.ts:78](../src/rng.ts#L78) |
| `getItem` | 純粋 |  | `T \| null` | 内側(createRng) | [src/rng.ts:107](../src/rng.ts#L107) |
| `getNeighbors` | 純粋 |  | `[number, number][]` | 公開 | [src/bot/neighbors.ts:67](../src/bot/neighbors.ts#L67) |
| `getNormal` | 純粋 |  | `number` | 内側(createRng) | [src/rng.ts:90](../src/rng.ts#L90) |
| `getPathDirs` | 純粋 |  | `[number, number][]` | 公開 | [src/bot/neighbors.ts:45](../src/bot/neighbors.ts#L45) |
| `getPercentage` | 純粋 |  | `number` | 内側(createRng) | [src/rng.ts:103](../src/rng.ts#L103) |
| `getSeed` | 純粋 |  | `-` | メソッド | [src/rng.ts:162](../src/rng.ts#L162) |
| `getShape` | 純粋 |  | `LetterShape` | ファイル内 | [src/shell/screens/titleLogo.ts:51](../src/shell/screens/titleLogo.ts#L51) |
| `getState` | 純粋 |  | `-` | メソッド | [src/rng.ts:175](../src/rng.ts#L175) |
| `getUniformInt` | 純粋 |  | `number` | 内側(createRng) | [src/rng.ts:84](../src/rng.ts#L84) |
| `getWeightedValue` | 純粋 |  | `K` | 内側(createRng) | [src/rng.ts:133](../src/rng.ts#L133) |

### `count` (9)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `countExploredCells` | 純粋 |  | `number` | ファイル内 | [src/bot/memory.ts:31](../src/bot/memory.ts#L31) |
| `countHeld` | 純粋 |  | `number` | ファイル内 | [src/game/items/identification.ts:20](../src/game/items/identification.ts#L20) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/statusBar.tsx:68](../src/shell/statusBar.tsx#L68) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/statusBar.tsx:74](../src/shell/statusBar.tsx#L74) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/statusBar.tsx:80](../src/shell/statusBar.tsx#L80) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/statusBar.tsx:86](../src/shell/statusBar.tsx#L86) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/statusBar.tsx:94](../src/shell/statusBar.tsx#L94) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/statusBar.tsx:101](../src/shell/statusBar.tsx#L101) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/statusBar.tsx:107](../src/shell/statusBar.tsx#L107) |

### `decide` (8)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `decideAction` | 純粋 |  | `BotDecision` | 公開 | [src/bot/policy.ts:69](../src/bot/policy.ts#L69) |
| `decideArmorToEquip` | 純粋 |  | `number \| undefined` | 公開 | [src/bot/equipmentPolicy.ts:89](../src/bot/equipmentPolicy.ts#L89) |
| `decideEquipmentScrollUse` | 純粋 |  | `ItemUseDecision \| undefined` | ファイル内 | [src/bot/itemUsePolicy.ts:50](../src/bot/itemUsePolicy.ts#L50) |
| `decideItemToUse` | 純粋 |  | `ItemUseDecision \| undefined` | 公開 | [src/bot/itemUsePolicy.ts:76](../src/bot/itemUsePolicy.ts#L76) |
| `decideRingToEquip` | 純粋 |  | `number \| undefined` | 公開 | [src/bot/equipmentPolicy.ts:124](../src/bot/equipmentPolicy.ts#L124) |
| `decideSecretSearch` | 純粋 |  | `"search" \| Position \| undefined` | 公開 | [src/bot/goals.ts:118](../src/bot/goals.ts#L118) |
| `decideWeaponToEquip` | 純粋 |  | `number \| undefined` | 公開 | [src/bot/equipmentPolicy.ts:54](../src/bot/equipmentPolicy.ts#L54) |
| `decideWeaponToThrow` | 純粋 |  | `{ readonly itemId: number; readonly direction: Direction } \| undefined` | 公開 | [src/bot/combatPolicy.ts:65](../src/bot/combatPolicy.ts#L65) |

### `parse` (8)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `parseCatalogSections` | 純粋 |  | `readonly CatalogSection[]` | 公開 | [src/shell/catalog/catalogEntries.ts:67](../src/shell/catalog/catalogEntries.ts#L67) |
| `parseEntry` | 純粋 |  | `RankingEntry \| undefined` | ファイル内 | [src/shell/ranking/rankingFormat.ts:28](../src/shell/ranking/rankingFormat.ts#L28) |
| `parseRankingContent` | 純粋 |  | `Result<readonly RankingEntry[], "malformed">` | 公開 | [src/shell/ranking/rankingFormat.ts:51](../src/shell/ranking/rankingFormat.ts#L51) |
| `parseReplayFileContent` | 純粋 |  | `Result<Replay, ReplayFileError>` | 公開 | [src/game/format/replayFormat.ts:23](../src/game/format/replayFormat.ts#L23) |
| `parseSaveFileContent` | 純粋 |  | `Result<GameState, SaveFileError>` | 公開 | [src/game/format/saveFormat.ts:23](../src/game/format/saveFormat.ts#L23) |
| `parseSeedArgument` | 純粋 |  | `number \| undefined` | 公開 | [src/shell/cliArgs.ts:10](../src/shell/cliArgs.ts#L10) |
| `parseSeedText` | 純粋 |  | `number \| undefined \| null` | 公開 | [src/shell/screens/setupSteps.ts:58](../src/shell/screens/setupSteps.ts#L58) |
| `parseTerminalProfile` | 純粋 |  | `TerminalProfile` | 公開 | [src/renderer/terminalProfile.ts:54](../src/renderer/terminalProfile.ts#L54) |

### `save` (8)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `saveGameState` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/saveFile.ts:16](../src/shell/saveFile.ts#L16) |
| `savePlayerName` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/ranking/rankingFile.ts:30](../src/shell/ranking/rankingFile.ts#L30) |
| `saveRanking` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/ranking/rankingFile.ts:56](../src/shell/ranking/rankingFile.ts#L56) |
| `saveReplay` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/replayFile.ts:16](../src/shell/replayFile.ts#L16) |
| `saveGame` | 副作用(間接) | 呼ぶ: saveGameState | `-` | メソッド | [src/shell/screens/cliPlatform.ts:36](../src/shell/screens/cliPlatform.ts#L36) |
| `savePlayerName` | 副作用(間接) | 呼ぶ: savePlayerName | `-` | メソッド | [src/shell/screens/cliPlatform.ts:42](../src/shell/screens/cliPlatform.ts#L42) |
| `saveRanking` | 副作用(間接) | 呼ぶ: saveRanking | `-` | メソッド | [src/shell/screens/cliPlatform.ts:44](../src/shell/screens/cliPlatform.ts#L44) |
| `saveReplay` | 副作用(間接) | 呼ぶ: saveReplay | `-` | メソッド | [src/shell/screens/cliPlatform.ts:38](../src/shell/screens/cliPlatform.ts#L38) |

### `load` (7)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `loadPlayerName` | 副作用 | 外部: readFileSync | `string \| undefined` | 公開 | [src/shell/ranking/rankingFile.ts:19](../src/shell/ranking/rankingFile.ts#L19) |
| `loadRanking` | 副作用 | 外部: readFileSync | `readonly RankingEntry[]` | 公開 | [src/shell/ranking/rankingFile.ts:43](../src/shell/ranking/rankingFile.ts#L43) |
| `loadReplay` | 副作用 | 外部: readFileSync | `Replay \| undefined` | 公開 | [src/shell/replayFile.ts:29](../src/shell/replayFile.ts#L29) |
| `loadSavedGameState` | 副作用 | 外部: readFileSync, rmSync | `LoadSaveOutcome` | 公開 | [src/shell/saveFile.ts:43](../src/shell/saveFile.ts#L43) |
| `loadPlayerName` | 副作用(間接) | 呼ぶ: loadPlayerName | `-` | メソッド | [src/shell/screens/cliPlatform.ts:41](../src/shell/screens/cliPlatform.ts#L41) |
| `loadRanking` | 副作用(間接) | 呼ぶ: loadRanking | `-` | メソッド | [src/shell/screens/cliPlatform.ts:43](../src/shell/screens/cliPlatform.ts#L43) |
| `loadSave` | 副作用(間接) | 呼ぶ: loadSavedGameState | `-` | メソッド | [src/shell/screens/cliPlatform.ts:35](../src/shell/screens/cliPlatform.ts#L35) |

### `list` (6)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `listDisguisesOn` | 純粋 |  | `readonly XerocDisguise[]` | ファイル内 | [src/game/emoji/enemyCells.ts:41](../src/game/emoji/enemyCells.ts#L41) |
| `listGameEndPages` | 純粋 |  | `readonly GameEndPage[]` | 公開 | [src/shell/screens/gameEnd/gameEndSteps.ts:18](../src/shell/screens/gameEnd/gameEndSteps.ts#L18) |
| `listInscription` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/screens/gameEnd/tombstone.ts:52](../src/shell/screens/gameEnd/tombstone.ts#L52) |
| `listItemSales` | 純粋 |  | `readonly ItemSale[]` | 公開 | [src/game/score.ts:22](../src/game/score.ts#L22) |
| `listSaleLines` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/gameEnd/victoryPages.tsx:66](../src/shell/screens/gameEnd/victoryPages.tsx#L66) |
| `listTitleMenu` | 純粋 |  | `readonly TitleMenuItem[]` | 公開 | [src/shell/screens/titleSteps.ts:23](../src/shell/screens/titleSteps.ts#L23) |

### `pick` (6)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `pickArenaStairs` | 純粋 |  | `Stairs` | ファイル内 | [src/game/initialState.ts:80](../src/game/initialState.ts#L80) |
| `pickByWeight` | 純粋 |  | `Entry` | 公開 | [src/game/floor/spawnTable.ts:132](../src/game/floor/spawnTable.ts#L132) |
| `pickConfusedStep` | 純粋 |  | `{ readonly target: Position \| undefined; readonly state: GameState }` | ファイル内 | [src/game/nextTurnState.ts:75](../src/game/nextTurnState.ts#L75) |
| `pickHallucinated` | 純粋 |  | `T` | ファイル内 | [src/game/emoji/enemyCells.ts:26](../src/game/emoji/enemyCells.ts#L26) |
| `pickNeighbour` | 純粋 |  | `number \| undefined` | 内側(drawLevelPassages) | [src/game/floor/terrain/levelPassages.ts:146](../src/game/floor/terrain/levelPassages.ts#L146) |
| `pickWandererTile` | 純粋 |  | `Position \| undefined` | ファイル内 | [src/game/turnEnd/wanderer.ts:32](../src/game/turnEnd/wanderer.ts#L32) |

### `advance` (5)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `advanceCatalogCover` | 純粋 |  | `ScreenStep` | ファイル内 | [src/shell/screens/screen.ts:58](../src/shell/screens/screen.ts#L58) |
| `advanceGameEnd` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/gameEnd/gameEndSteps.ts:23](../src/shell/screens/gameEnd/gameEndSteps.ts#L23) |
| `advanceScreen` | 純粋 |  | `ScreenStep \| undefined` | 公開 | [src/shell/screens/screen.ts:86](../src/shell/screens/screen.ts#L86) |
| `advanceSetup` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/setupSteps.ts:101](../src/shell/screens/setupSteps.ts#L101) |
| `advanceTitle` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/titleSteps.ts:28](../src/shell/screens/titleSteps.ts#L28) |

### `can` (5)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `canFlyAgain` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/turn/enemyFlight.ts:29](../src/game/enemies/turn/enemyFlight.ts#L29) |
| `canSeeEnemy` | 純粋 |  | `boolean` | 公開 | [src/game/vision.ts:164](../src/game/vision.ts#L164) |
| `canSeeInvisible` | 純粋 |  | `boolean` | 公開 | [src/game/vision.ts:146](../src/game/vision.ts#L146) |
| `canStepBetween` | 純粋 |  | `boolean` | 公開 | [src/game/directions.ts:41](../src/game/directions.ts#L41) |
| `canThrowItem` | 純粋 |  | `boolean` | 公開 | [src/game/inventoryKeymap.ts:56](../src/game/inventoryKeymap.ts#L56) |

### `remove` (5)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `removeControlCharacters` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/setupSteps.ts:34](../src/shell/screens/setupSteps.ts#L34) |
| `removeDisguise` | 純粋 |  | `Enemy` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:45](../src/game/enemies/abilities/xerocDisguise.ts#L45) |
| `removeHeldItem` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:38](../src/game/items/inventory/inventory.ts#L38) |
| `removeHeldItemAtIndex` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:56](../src/game/items/inventory/inventory.ts#L56) |
| `removeOneOf` | 純粋 |  | `readonly HeldItem[]` | ファイル内 | [src/game/enemies/abilities/enemyFlee.ts:44](../src/game/enemies/abilities/enemyFlee.ts#L44) |

### `use` (5)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `useInventoryInteraction` | フック | useState | `InventoryInteraction` | 公開 | [src/shell/inventoryInteraction.ts:45](../src/shell/inventoryInteraction.ts#L45) |
| `useRanking` | フック | useState | `RankingHold` | 公開 | [src/shell/ranking/useRanking.ts:28](../src/shell/ranking/useRanking.ts#L28) |
| `useSkippedOnInput` | フック | useState, useEffect | `boolean` | ファイル内 | [src/shell/screens/titleScreen.tsx:58](../src/shell/screens/titleScreen.tsx#L58) |
| `useTerminalSize` | フック | useStdout, useState, useEffect | `TerminalSize \| undefined` | 公開 | [src/shell/screens/terminalFit.tsx:34](../src/shell/screens/terminalFit.tsx#L34) |
| `useFrameCount` | 副作用 | 外部: Reactの状態(setInterval), clearInterval | `number` | ファイル内 | [src/shell/screens/titleScreen.tsx:45](../src/shell/screens/titleScreen.tsx#L45) |

### `add` (4)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `addDoor` | 純粋 |  | `void` | 公開 | [src/game/floor/terrain/roomShape.ts:19](../src/game/floor/terrain/roomShape.ts#L19) |
| `addDoors` | 純粋 |  | `void` | 公開 | [src/game/floor/terrain/roomShape.ts:24](../src/game/floor/terrain/roomShape.ts#L24) |
| `addStrength` | 純粋 |  | `number` | 公開 | [src/game/combat/strength.ts:71](../src/game/combat/strength.ts#L71) |
| `addToInventory` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:32](../src/game/items/inventory/inventory.ts#L32) |

### `collect` (4)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `collectDoors` | 純粋 |  | `ReadonlySet<string>` | ファイル内 | [src/game/emoji/frame.ts:70](../src/game/emoji/frame.ts#L70) |
| `collectNotices` | 純粋 |  | `readonly GameNotice[]` | ファイル内 | [src/shell/screens/screenView.tsx:48](../src/shell/screens/screenView.tsx#L48) |
| `collectSpawnPool` | 純粋 |  | `Position[]` | 公開 | [src/game/floor/spawnPool.ts:86](../src/game/floor/spawnPool.ts#L86) |
| `collectTeleportTargets` | 純粋 |  | `readonly Position[]` | ファイル内 | [src/game/teleport.ts:15](../src/game/teleport.ts#L15) |

### `has` (4)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `hasCursedEquipped` | 純粋 |  | `boolean` | ファイル内 | [src/bot/itemUsePolicy.ts:39](../src/bot/itemUsePolicy.ts#L39) |
| `hasEquippedRing` | 純粋 |  | `boolean` | 公開 | [src/game/items/rings/rings.ts:27](../src/game/items/rings/rings.ts#L27) |
| `hasInventorySpace` | 純粋 |  | `boolean` | ファイル内 | [src/bot/goals.ts:20](../src/bot/goals.ts#L20) |
| `hasItemIdentity` | 純粋 |  | `kind is EquipmentItemKind \| WandKind` | 公開 | [src/game/events.ts:221](../src/game/events.ts#L221) |

### `create` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `createInitialBotMemory` | 純粋 |  | `BotMemory` | 公開 | [src/bot/memory.ts:22](../src/bot/memory.ts#L22) |
| `createNewSession` | 副作用 | 外部: Date.now | `Session` | 公開 | [src/shell/session.ts:26](../src/shell/session.ts#L26) |
| `createRng` | 副作用 | 引数を省いたとき: Date.now | `Rng` | 公開 | [src/rng.ts:74](../src/rng.ts#L74) |

### `render` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `renderPage` | 純粋 | JSXを返す | `ReactNode` | ファイル内 | [src/shell/screens/gameEnd/gameEndView.tsx:79](../src/shell/screens/gameEnd/gameEndView.tsx#L79) |
| `renderRun` | 純粋 | JSXを返す | `-` | 内側(ScreenView) | [src/shell/screens/screenView.tsx:96](../src/shell/screens/screenView.tsx#L96) |
| `renderTextPage` | 純粋 | JSXを返す | `ReactNode` | 公開 | [src/shell/screens/textPages/textPageView.tsx:49](../src/shell/screens/textPages/textPageView.tsx#L49) |

### `step` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `stepChase` | 純粋 |  | `EnemyMovementResult` | 公開 | [src/game/enemies/turn/enemyMovement.ts:85](../src/game/enemies/turn/enemyMovement.ts#L85) |
| `stepUniform` | 純粋 |  | `UniformStep` | 公開 | [src/rng.ts:39](../src/rng.ts#L39) |
| `stepWandering` | 純粋 |  | `WanderStep` | 公開 | [src/game/enemies/turn/enemyMovement.ts:138](../src/game/enemies/turn/enemyMovement.ts#L138) |

### `append` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `appendSeedNotice` | 純粋 |  | `readonly PageLine[]` | ファイル内 | [src/shell/screens/textPages/textPageView.tsx:33](../src/shell/screens/textPages/textPageView.tsx#L33) |
| `appendToName` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/setupSteps.ts:71](../src/shell/screens/setupSteps.ts#L71) |

### `center` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `centerInside` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/gameEnd/tombstone.ts:45](../src/shell/screens/gameEnd/tombstone.ts#L45) |
| `centerPadding` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/titleScreen.tsx:77](../src/shell/screens/titleScreen.tsx#L77) |

### `check` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `checkFloorItem` | 純粋 |  | `-` | 公開 | [src/game/format/itemChecks.ts:176](../src/game/format/itemChecks.ts#L176) |
| `checkHeldItem` | 純粋 |  | `-` | 公開 | [src/game/format/itemChecks.ts:88](../src/game/format/itemChecks.ts#L88) |

### `delete` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `deleteSavedGame` | 副作用 | 外部: rmSync | `void` | 公開 | [src/shell/saveFile.ts:65](../src/shell/saveFile.ts#L65) |
| `deleteSave` | 副作用(間接) | 呼ぶ: deleteSavedGame | `-` | メソッド | [src/shell/screens/cliPlatform.ts:37](../src/shell/screens/cliPlatform.ts#L37) |

### `dice` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `dice` | 純粋 |  | `DamageDice` | ファイル内 | [src/game/enemies/enemyStats.ts:19](../src/game/enemies/enemyStats.ts#L19) |
| `dice` | 純粋 |  | `DamageDice` | ファイル内 | [src/game/items/equipment/equipmentKinds.ts:29](../src/game/items/equipment/equipmentKinds.ts#L29) |

### `dig` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `dig` | 純粋 |  | `void` | 内側(carveMaze) | [src/game/floor/terrain/levelMaze.ts:44](../src/game/floor/terrain/levelMaze.ts#L44) |
| `dig` | 純粋 |  | `void` | 内側(drawLevelTerrain) | [src/game/floor/terrain/levelTerrain.ts:29](../src/game/floor/terrain/levelTerrain.ts#L29) |

### `drain` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `drainLevel` | 純粋 |  | `{ readonly level: number; readonly experience: number } \| undefined` | ファイル内 | [src/game/enemies/abilities/vitalityDrain.ts:37](../src/game/enemies/abilities/vitalityDrain.ts#L37) |
| `drainVitality` | 純粋 |  | `OnHit` | ファイル内 | [src/game/enemies/enemyAttack.ts:54](../src/game/enemies/enemyAttack.ts#L54) |

### `edit` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `editName` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/setupSteps.ts:80](../src/shell/screens/setupSteps.ts#L80) |
| `editSeed` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/setupSteps.ts:87](../src/shell/screens/setupSteps.ts#L87) |

### `leave` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `leavePage` | 純粋 |  | `ScreenStep` | ファイル内 | [src/shell/screens/screen.ts:49](../src/shell/screens/screen.ts#L49) |
| `leave` | 副作用 | 外部: Reactの状態(setSession), Reactの状態(setScreen) | `void` | 内側(App) | [src/shell/screens/app.tsx:65](../src/shell/screens/app.tsx#L65) |

### `move` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `move` | 純粋 |  | `EnemyTurnResult` | 内側(deriveEnemyTurnResult) | [src/game/enemies/turn/enemySpeed.ts:50](../src/game/enemies/turn/enemySpeed.ts#L50) |
| `moveAction` | 純粋 |  | `Action` | ファイル内 | [src/game/keymap.ts:4](../src/game/keymap.ts#L4) |

### `name` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `nameEnemy` | 純粋 |  | `EnemyName` | 公開 | [src/game/vision.ts:158](../src/game/vision.ts#L158) |
| `nameOf` | 純粋 |  | `string` | 内側(formatItemUseEvent) | [src/shell/itemEventMessages.ts:99](../src/shell/itemEventMessages.ts#L99) |

### `pad` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `padEndToWidth` | 純粋 |  | `string` | ファイル内 | [src/shell/ranking/rankingText.ts:50](../src/shell/ranking/rankingText.ts#L50) |
| `padStartToWidth` | 純粋 |  | `string` | ファイル内 | [src/shell/ranking/rankingText.ts:53](../src/shell/ranking/rankingText.ts#L53) |

### `read` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `readTerminalSize` | 純粋 |  | `TerminalSize \| undefined` | ファイル内 | [src/shell/screens/terminalFit.tsx:26](../src/shell/screens/terminalFit.tsx#L26) |
| `readLicenseText` | 副作用 | 外部: readFileSync | `-` | メソッド | [src/shell/screens/cliPlatform.ts:40](../src/shell/screens/cliPlatform.ts#L40) |

### `record` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `recordAction` | 純粋 |  | `Session` | 公開 | [src/shell/session.ts:52](../src/shell/session.ts#L52) |
| `recordRun` | 副作用 | 外部: Date.now, Reactの状態(setRanking), Reactの状態(setLastEntry), Reactの状態(setLastRank) | `void` | 内側(useRanking) | [src/shell/ranking/useRanking.ts:34](../src/shell/ranking/useRanking.ts#L34) |

### `rolls` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `rollsCarriedItem` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/enemyPack.ts:30](../src/game/enemies/enemyPack.ts#L30) |
| `rollsZero` | 純粋 |  | `{ readonly zero: boolean; readonly rng: RngState }` | ファイル内 | [src/game/enemies/abilities/dragonFlame.ts:25](../src/game/enemies/abilities/dragonFlame.ts#L25) |

### `score` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `scoreArmor` | 純粋 |  | `number` | ファイル内 | [src/bot/equipmentPolicy.ts:45](../src/bot/equipmentPolicy.ts#L45) |
| `scoreWeapon` | 純粋 |  | `number` | ファイル内 | [src/bot/equipmentPolicy.ts:37](../src/bot/equipmentPolicy.ts#L37) |

### `set` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `setSeed` | 外側を書き換え | seedValue, state | `-` | メソッド | [src/rng.ts:163](../src/rng.ts#L163) |
| `setState` | 外側を書き換え | state | `-` | メソッド | [src/rng.ts:176](../src/rng.ts#L176) |

### `split` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `splitTableRow` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/catalog/catalogEntries.ts:32](../src/shell/catalog/catalogEntries.ts#L32) |
| `splitTableRow` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/catalog/catalogHtml.ts:21](../src/shell/catalog/catalogHtml.ts#L21) |

### `sum` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `sumRingBonus` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:57](../src/game/items/equipment/equipmentStats.ts#L57) |
| `sumWeights` | 純粋 |  | `number` | ファイル内 | [src/game/floor/spawnTable.ts:110](../src/game/floor/spawnTable.ts#L110) |

### `update` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `updateMemoryForTurn` | 純粋 |  | `BotMemory` | 公開 | [src/bot/memory.ts:63](../src/bot/memory.ts#L63) |
| `update` | 副作用 | 外部: Reactの状態(setSize) | `void` | 内側(useTerminalSize) | [src/shell/screens/terminalFit.tsx:38](../src/shell/screens/terminalFit.tsx#L38) |

### `validate` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `validateGameState` | 純粋 |  | `Result<GameState, string>` | 公開 | [src/game/format/validateGameState.ts:188](../src/game/format/validateGameState.ts#L188) |
| `validateReplay` | 純粋 |  | `Result<Replay, string>` | 公開 | [src/game/format/validateReplay.ts:52](../src/game/format/validateReplay.ts#L52) |

### `view` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `viewFloorItem` | 純粋 |  | `FloorItemView` | 公開 | [src/game/items/itemShape.ts:106](../src/game/items/itemShape.ts#L106) |
| `viewHeldItem` | 純粋 |  | `HeldItemView` | 公開 | [src/game/items/itemShape.ts:87](../src/game/items/itemShape.ts#L87) |

### `with` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `withEvent` | 純粋 |  | `OnHit` | ファイル内 | [src/game/enemies/enemyAttack.ts:51](../src/game/enemies/enemyAttack.ts#L51) |
| `withEvents` | 純粋 |  | `EnemyTurnProgress` | 公開 | [src/game/enemies/turn/adjacentAction.ts:16](../src/game/enemies/turn/adjacentAction.ts#L16) |

### `wrap` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `wrapIndented` | 純粋 |  | `PageLine[]` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:31](../src/shell/screens/textPages/catalogPages.ts#L31) |
| `wrapText` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/textPages/pagination.ts:51](../src/shell/screens/textPages/pagination.ts#L51) |

### `act` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `act` | 純粋 |  | `EnemyActionResult` | 内側(deriveEnemyTurnResult) | [src/game/enemies/turn/enemySpeed.ts:48](../src/game/enemies/turn/enemySpeed.ts#L48) |

### `always` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `always` | 純粋 |  | `-` | ファイル内 | [src/game/items/identification.ts:17](../src/game/items/identification.ts#L17) |

### `aquator` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `aquator` | 純粋 |  | `-` | メソッド | [src/game/enemies/enemyAttack.ts:71](../src/game/enemies/enemyAttack.ts#L71) |

### `array` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `arrayOf` | 純粋 |  | `Check<readonly T[]>` | 公開 | [src/game/format/schema.ts:52](../src/game/format/schema.ts#L52) |

### `arrow` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `arrow` | 純粋 |  | `-` | メソッド | [src/game/traps/trapEffects.ts:100](../src/game/traps/trapEffects.ts#L100) |

### `asks` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `asksZapDirection` | 純粋 |  | `boolean` | 公開 | [src/game/inventoryKeymap.ts:83](../src/game/inventoryKeymap.ts#L83) |

### `at` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `at` | 純粋 |  | `T` | 公開 | [src/indexing.ts:10](../src/indexing.ts#L10) |

### `attack` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `attackWithDice` | 純粋 |  | `EnemyActionResult & { readonly landed: boolean }` | ファイル内 | [src/game/enemies/turn/adjacentAction.ts:128](../src/game/enemies/turn/adjacentAction.ts#L128) |

### `bear` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `bear` | 純粋 |  | `-` | メソッド | [src/game/traps/trapEffects.ts:78](../src/game/traps/trapEffects.ts#L78) |

### `blanks` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `blanks` | 純粋 |  | `string` | 内側(buildTombstoneRows) | [src/shell/screens/gameEnd/tombstone.ts:72](../src/shell/screens/gameEnd/tombstone.ts#L72) |

### `carry` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `carryOut` | 副作用 | 外部: Reactの状態(setLastPlayerName), Reactの状態(setSession), Reactの状態(setSavedState) | `void` | 内側(App) | [src/shell/screens/app.tsx:74](../src/shell/screens/app.tsx#L74) |

### `carve` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `carveMaze` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/terrain/levelMaze.ts:30](../src/game/floor/terrain/levelMaze.ts#L30) |

### `cell` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `cellOf` | 純粋 |  | `string \| undefined` | 内側(toEntry) | [src/shell/catalog/catalogEntries.ts:42](../src/shell/catalog/catalogEntries.ts#L42) |

### `choose` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `chooseGoal` | 純粋 |  | `BotGoal` | 公開 | [src/bot/goals.ts:69](../src/bot/goals.ts#L69) |

### `chunk` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `chunkLines` | 純粋 |  | `readonly (readonly string[])[]` | ファイル内 | [src/shell/screens/gameEnd/victoryPages.tsx:88](../src/shell/screens/gameEnd/victoryPages.tsx#L88) |

### `clamp` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `clampIndex` | 純粋 |  | `number` | 公開 | [src/shell/screens/screenTypes.ts:94](../src/shell/screens/screenTypes.ts#L94) |

### `clone` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `clone` | 純粋 |  | `-` | メソッド | [src/rng.ts:180](../src/rng.ts#L180) |

### `close` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `close` | 副作用 | 外部: Reactの状態(setIsOpen), Reactの状態(setSelectedItem), Reactの状態(setPendingTargetFor), Reactの状態(setPendingDirectionFor) | `void` | 内側(useInventoryInteraction) | [src/shell/inventoryInteraction.ts:58](../src/shell/inventoryInteraction.ts#L58) |

### `color` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `colorProps` | 純粋 |  | `{ color?: string; backgroundColor?: string }` | ファイル内 | [src/renderer/MapRow.tsx:13](../src/renderer/MapRow.tsx#L13) |

### `compute` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `computePlayerVisiblePoints` | 純粋 |  | `ReadonlySet<string>` | 公開 | [src/game/vision.ts:30](../src/game/vision.ts#L30) |

### `dart` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `dart` | 純粋 |  | `-` | メソッド | [src/game/traps/trapEffects.ts:99](../src/game/traps/trapEffects.ts#L99) |

### `decode` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `decodePointKey` | 純粋 |  | `[number, number]` | 公開 | [src/pointkey.ts:12](../src/pointkey.ts#L12) |

### `deep` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `deepEnough` | 純粋 |  | `boolean` | 内側(drawHiddenTiles) | [src/game/floor/terrain/hiddenTiles.ts:32](../src/game/floor/terrain/hiddenTiles.ts#L32) |

### `distance` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `distanceSquared` | 純粋 |  | `number` | ファイル内 | [src/game/enemies/turn/enemyMovement.ts:30](../src/game/enemies/turn/enemyMovement.ts#L30) |

### `empty` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `emptyPayload` | 純粋 |  | `-` | 公開 | [src/game/format/itemEventPayloads.ts:25](../src/game/format/itemEventPayloads.ts#L25) |

### `encode` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `encodePointKey` | 純粋 |  | `string` | 公開 | [src/pointkey.ts:7](../src/pointkey.ts#L7) |

### `err` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `err` | 純粋 |  | `Result<never, E>` | 公開 | [src/result.ts:16](../src/result.ts#L16) |

### `escape` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `escapeHtml` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:10](../src/shell/catalog/catalogHtml.ts#L10) |

### `filter` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `filterScrollTargets` | 純粋 |  | `readonly HeldItem[] \| undefined` | 公開 | [src/game/inventoryKeymap.ts:47](../src/game/inventoryKeymap.ts#L47) |

### `fly` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `flyFlame` | 純粋 |  | `EnemyTurnProgress` | ファイル内 | [src/game/enemies/abilities/dragonFlame.ts:58](../src/game/enemies/abilities/dragonFlame.ts#L58) |

### `forgets` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `forgets` | 純粋 |  | `boolean` | 内側(deriveExploredState) | [src/game/vision.ts:64](../src/game/vision.ts#L64) |

### `grid` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `gridOf` | 純粋 |  | `Check<readonly (readonly Cell[])[]>` | 公開 | [src/game/format/schema.ts:105](../src/game/format/schema.ts#L105) |

### `group` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `groupIntoRuns` | 純粋 |  | `CellRun[]` | 公開 | [src/renderer/runs.ts:27](../src/renderer/runs.ts#L27) |

### `guard` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `guardGold` | 純粋 |  | `Enemy` | ファイル内 | [src/game/enemies/wakeMonster.ts:75](../src/game/enemies/wakeMonster.ts#L75) |

### `guarded` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `guarded` | 純粋 |  | `Check<T>` | 公開 | [src/game/format/schema.ts:14](../src/game/format/schema.ts#L14) |

### `handle` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `handleInput` | 副作用 | 外部: Reactの状態(setPendingTargetFor), Reactの状態(setPendingDirectionFor), Reactの状態(setSelectedItem) | `Action \| undefined` | 内側(useInventoryInteraction) | [src/shell/inventoryInteraction.ts:65](../src/shell/inventoryInteraction.ts#L65) |

### `identify` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `identifyItemKind` | 純粋 |  | `readonly ItemKind[]` | ファイル内 | [src/game/items/use.ts:14](../src/game/items/use.ts#L14) |

### `in` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `inRoom` | 純粋 |  | `boolean` | 内側(drawTreasureRoom) | [src/game/floor/treasureRoom.ts:64](../src/game/floor/treasureRoom.ts#L64) |

### `insert` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `insertRankingEntry` | 純粋 |  | `RankingInsertion` | 公開 | [src/shell/ranking/ranking.ts:83](../src/shell/ranking/ranking.ts#L83) |

### `integer` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `integer` | 純粋 |  | `Check<number>` | 公開 | [src/game/format/schema.ts:20](../src/game/format/schema.ts#L20) |

### `item` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `itemDrawShare` | 純粋 |  | `SpawnInfo` | 公開 | [src/shell/catalog/catalogData.ts:31](../src/shell/catalog/catalogData.ts#L31) |

### `join` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `join` | 純粋 |  | `void` | 内側(drawLevelPassages) | [src/game/floor/terrain/levelPassages.ts:159](../src/game/floor/terrain/levelPassages.ts#L159) |

### `jump` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `jumpCatalogSection` | 純粋 |  | `number \| undefined` | ファイル内 | [src/shell/screens/screen.ts:33](../src/shell/screens/screen.ts#L33) |

### `keep` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `keep` | 純粋 |  | `void` | 内側(deriveEnemyTurnState) | [src/game/enemies/enemies.ts:63](../src/game/enemies/enemies.ts#L63) |

### `kind` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `kindOf` | 純粋 |  | `Check<Kind>` | ファイル内 | [src/game/format/itemChecks.ts:31](../src/game/format/itemChecks.ts#L31) |

### `leads` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `leadsOut` | 純粋 |  | `boolean` | 内側(findRoomExits) | [src/game/floor/passages.ts:37](../src/game/floor/passages.ts#L37) |

### `literal` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `literal` | 純粋 |  | `Check<Expected>` | 公開 | [src/game/format/schema.ts:100](../src/game/format/schema.ts#L100) |

### `merge` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `mergeXerocUnmasking` | 純粋 |  | `{ readonly progress: EnemyTurnProgress; readonly unmasked: boolean }` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:97](../src/game/enemies/abilities/xerocDisguise.ts#L97) |

### `mysterious` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `mysterious` | 純粋 |  | `-` | メソッド | [src/game/traps/trapEffects.ts:102](../src/game/traps/trapEffects.ts#L102) |

### `never` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `never` | 純粋 |  | `-` | ファイル内 | [src/game/items/identification.ts:18](../src/game/items/identification.ts#L18) |

### `normalize` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `normalizePlayerName` | 純粋 |  | `string` | 公開 | [src/shell/screens/setupSteps.ts:67](../src/shell/screens/setupSteps.ts#L67) |

### `object` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `objectOf` | 純粋 |  | `Check<T>` | 公開 | [src/game/format/schema.ts:77](../src/game/format/schema.ts#L77) |

### `ok` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `ok` | 純粋 |  | `Result<T, never>` | 公開 | [src/result.ts:12](../src/result.ts#L12) |

### `on` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `onFloor` | 純粋 |  | `boolean` | 内側(findMisplacedField) | [src/game/format/crossFieldChecks.ts:12](../src/game/format/crossFieldChecks.ts#L12) |

### `open` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `open` | 副作用 | 外部: Reactの状態(setIsOpen) | `-` | メソッド | [src/shell/inventoryInteraction.ts:137](../src/shell/inventoryInteraction.ts#L137) |

### `optional` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `optional` | 純粋 |  | `Check<T \| undefined>` | 公開 | [src/game/format/schema.ts:49](../src/game/format/schema.ts#L49) |

### `or` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `orUndefined` | 純粋 |  | `Check<T \| undefined>` | 公開 | [src/game/format/schema.ts:41](../src/game/format/schema.ts#L41) |

### `paginate` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `paginateBlocks` | 純粋 |  | `readonly (readonly Line[])[]` | 公開 | [src/shell/screens/textPages/pagination.ts:82](../src/shell/screens/textPages/pagination.ts#L82) |

### `pair` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `pairKey` | 純粋 |  | `string` | 内側(drawLevelPassages) | [src/game/floor/terrain/levelPassages.ts:143](../src/game/floor/terrain/levelPassages.ts#L143) |

### `passable` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `passable` | 純粋 |  | `boolean` | 内側(findNearestReachableTarget) | [src/bot/pathfinding.ts:35](../src/bot/pathfinding.ts#L35) |

### `picked` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `pickedUp` | 純粋 |  | `-` | メソッド | [src/game/format/itemChecks.ts:161](../src/game/format/itemChecks.ts#L161) |

### `put` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `putPassage` | 純粋 |  | `void` | 内側(carveMaze) | [src/game/floor/terrain/levelMaze.ts:37](../src/game/floor/terrain/levelMaze.ts#L37) |

### `refine` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `refine` | 純粋 |  | `Check<T>` | 公開 | [src/game/format/schema.ts:33](../src/game/format/schema.ts#L33) |

### `replace` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `replaceHeldItem` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:48](../src/game/items/inventory/inventory.ts#L48) |

### `reveals` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `revealsItemKind` | 純粋 |  | `boolean` | 公開 | [src/game/items/identification.ts:103](../src/game/items/identification.ts#L103) |

### `rust` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `rust` | 純粋 |  | `-` | メソッド | [src/game/traps/trapEffects.ts:90](../src/game/traps/trapEffects.ts#L90) |

### `same` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `sameStyle` | 純粋 |  | `boolean` | ファイル内 | [src/renderer/runs.ts:18](../src/renderer/runs.ts#L18) |

### `scorpion` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `scorpion` | 純粋 |  | `-` | メソッド | [src/game/enemies/enemyAttack.ts:83](../src/game/enemies/enemyAttack.ts#L83) |

### `seed` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `seedToState` | 純粋 |  | `RngState` | 公開 | [src/rng.ts:25](../src/rng.ts#L25) |

### `sensed` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `sensedItems` | 純粋 |  | `-` | ファイル内 | [src/game/format/validateGameState.ts:77](../src/game/format/validateGameState.ts#L77) |

### `shape` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `shapeOfKind` | 純粋 |  | `FloorItemView["shape"]` | 公開 | [src/game/items/itemShape.ts:31](../src/game/items/itemShape.ts#L31) |

### `should` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `shouldRestToHeal` | 純粋 |  | `boolean` | 公開 | [src/bot/combatPolicy.ts:107](../src/bot/combatPolicy.ts#L107) |

### `shuffle` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `shuffle` | 純粋 |  | `T[]` | 内側(createRng) | [src/rng.ts:119](../src/rng.ts#L119) |

### `steal` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `stealAndFlee` | 純粋 |  | `-` | ファイル内 | [src/game/enemies/turn/adjacentAction.ts:37](../src/game/enemies/turn/adjacentAction.ts#L37) |

### `teleport` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `teleport` | 純粋 |  | `-` | メソッド | [src/game/traps/trapEffects.ts:76](../src/game/traps/trapEffects.ts#L76) |

### `tiles` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `tiles` | 純粋 |  | `string` | 内側(buildTombstoneRows) | [src/shell/screens/gameEnd/tombstone.ts:71](../src/shell/screens/gameEnd/tombstone.ts#L71) |

### `toggle` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `toggleSlowedTurn` | 純粋 |  | `EnemySpeed` | ファイル内 | [src/game/enemies/turn/enemySpeed.ts:15](../src/game/enemies/turn/enemySpeed.ts#L15) |

### `trace` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `traceFlight` | 純粋 |  | `{ readonly stop: Position; readonly target: Enemy \| undefined }` | 公開 | [src/game/items/throw.ts:26](../src/game/items/throw.ts#L26) |

### `trapdoor` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `trapdoor` | 純粋 |  | `-` | メソッド | [src/game/traps/trapEffects.ts:75](../src/game/traps/trapEffects.ts#L75) |

### `vampire` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `vampire` | 純粋 |  | `-` | メソッド | [src/game/enemies/enemyAttack.ts:79](../src/game/enemies/enemyAttack.ts#L79) |

### `wraith` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `wraith` | 純粋 |  | `-` | メソッド | [src/game/enemies/enemyAttack.ts:81](../src/game/enemies/enemyAttack.ts#L81) |
