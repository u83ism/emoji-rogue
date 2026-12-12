# 関数名の棚卸し

`src/`のテスト以外の、名前の付いた関数を全部集め、名前ではなく本体の中身で「純粋/副作用あり」に分けた一覧。命名の規約(`.claude/rules/functional-style.md`)を見直す材料。**生成物なので手で直さない**(`npm run docs:functions`、`review-function-names`スキル)。コミット 8a9355b4 時点。

## 判定の仕方

| 判定 | 意味 |
|---|---|
| 副作用 | 本体で外の世界に触れる: `Math.random`・`Date.now`・`new Date()`・`node:fs`など・`process`・`console`・タイマー・`window`など |
| 副作用(間接) | 自分では触れないが、副作用の関数を名前で呼んでいる |
| フック | Reactのフック(`use*`)を呼ぶ。画面の状態を持つ |
| 画面の状態 | Reactの状態を更新する(`setX`)だけ。外の世界には触れないので、副作用の動詞は要らない(2026-12-04本人決定) |
| 外側を書き換え | 自分の外で宣言された変数・オブジェクトに代入している(閉包の中の状態など) |
| 純粋 | 上のどれも無い |

- 「名前」は`const x = () => …`・`function`・オブジェクトのメソッドの名前。無名のコールバックは含まない。関数の中の関数は「内側(外の関数名)」
- 動詞は名前の先頭の小文字の並び(`deriveLevelUpState`→`derive`)。大文字で始まるものはコンポーネント名
- 戻り値の型は、書かれているときだけ(`-`は推論任せ)
- 型が`Record<…>`の対照表(`ON_HIT_EFFECTS`など)の中の関数は「表の項目」。名前は種類の名前(`vampire`)で関数の名前ではないので、規約との照合と動詞の集計から外し、別の節に載せる

**限界**: 引数で渡された物のメソッド越しの副作用(`platform.saveGame(…)`)は追えない(名前で呼ぶ関数だけをたどる)。ただし型が`NodeJS.`の引数(`stdout: NodeJS.WriteStream`)は外の資源として、中身を読むだけで副作用と見る。引数の中身の書き換えは代入の形でしか見ない(`push`などは見ない)。同じ名前の関数が複数あるときは、どれか1つが副作用なら「間接」にする

## 全体

全981個。純粋919・外側を書き換え4・副作用21・フック14・画面の状態9・副作用(間接)14。

## 規約との食い違い(3)

| 名前 | 食い違い | 判定 | 戻り値 | 場所 |
|---|---|---|---|---|
| `performRunEnd` | 副作用の動詞なのに純粋 | 純粋 | `void` | [src/shell/screens/runEnd.ts:24](../src/shell/screens/runEnd.ts#L24) |
| `setSession` | 副作用なのに副作用の動詞でない | 副作用(間接) | `void` | [src/shell/useGameSession.ts:95](../src/shell/useGameSession.ts#L95) |
| `performPlayerAction` | 副作用の動詞なのに純粋 | 純粋 | `void` | [src/shell/useGameSession.ts:107](../src/shell/useGameSession.ts#L107) |

## 動詞ごとの数

| 動詞 | 個数 | 内訳 |
|---|---|---|
| `format` | 185 | 純粋185 |
| `derive` | 125 | 純粋125 |
| `is` | 123 | 純粋123 |
| `to` | 67 | 純粋67 |
| `calculate` | 49 | 純粋49 |
| `find` | 49 | 純粋49 |
| `build` | 45 | 純粋45 |
| `(コンポーネント名)` | 33 | 純粋29・フック4 |
| `draw` | 32 | 純粋30・外側を書き換え2 |
| `roll` | 17 | 純粋17 |
| `use` | 15 | フック10・副作用5 |
| `count` | 14 | 純粋14 |
| `save` | 14 | 副作用6・画面の状態3・副作用(間接)5 |
| `pick` | 13 | 純粋13 |
| `load` | 10 | 副作用5・副作用(間接)5 |
| `decide` | 9 | 純粋9 |
| `has` | 9 | 純粋9 |
| `list` | 9 | 純粋9 |
| `parse` | 9 | 純粋9 |
| `can` | 6 | 純粋6 |
| `remove` | 6 | 純粋6 |
| `with` | 5 | 純粋5 |
| `collect` | 4 | 純粋4 |
| `edit` | 3 | 純粋3 |
| `perform` | 3 | 純粋2・副作用(間接)1 |
| `read` | 3 | 副作用2・外側を書き換え1 |
| `render` | 3 | 純粋3 |
| `score` | 3 | 純粋3 |
| `sum` | 3 | 純粋3 |
| `add` | 2 | 純粋2 |
| `center` | 2 | 純粋2 |
| `check` | 2 | 純粋2 |
| `clamp` | 2 | 純粋2 |
| `delete` | 2 | 副作用(間接)1・副作用1 |
| `dice` | 2 | 純粋2 |
| `dig` | 2 | 純粋2 |
| `encode` | 2 | 純粋2 |
| `filter` | 2 | 純粋2 |
| `handle` | 2 | 画面の状態1・純粋1 |
| `migrate` | 2 | 純粋2 |
| `move` | 2 | 純粋2 |
| `normalize` | 2 | 純粋2 |
| `open` | 2 | 画面の状態2 |
| `pad` | 2 | 純粋2 |
| `should` | 2 | 純粋2 |
| `split` | 2 | 純粋2 |
| `update` | 2 | 副作用(間接)1・画面の状態1 |
| `validate` | 2 | 純粋2 |
| `view` | 2 | 純粋2 |
| `wrap` | 2 | 純粋2 |
| `act` | 1 | 純粋1 |
| `always` | 1 | 純粋1 |
| `append` | 1 | 純粋1 |
| `array` | 1 | 純粋1 |
| `at` | 1 | 純粋1 |
| `capitalize` | 1 | 純粋1 |
| `carve` | 1 | 純粋1 |
| `channel` | 1 | 純粋1 |
| `charged` | 1 | 純粋1 |
| `chebyshev` | 1 | 純粋1 |
| `choose` | 1 | 純粋1 |
| `chunk` | 1 | 純粋1 |
| `closed` | 1 | 純粋1 |
| `compute` | 1 | 純粋1 |
| `create` | 1 | 副作用1 |
| `decode` | 1 | 純粋1 |
| `drain` | 1 | 純粋1 |
| `empty` | 1 | 純粋1 |
| `err` | 1 | 純粋1 |
| `escape` | 1 | 純粋1 |
| `grid` | 1 | 純粋1 |
| `group` | 1 | 純粋1 |
| `guarded` | 1 | 純粋1 |
| `held` | 1 | 純粋1 |
| `hit` | 1 | 純粋1 |
| `insert` | 1 | 純粋1 |
| `integer` | 1 | 純粋1 |
| `item` | 1 | 純粋1 |
| `join` | 1 | 純粋1 |
| `jump` | 1 | 純粋1 |
| `keep` | 1 | 純粋1 |
| `kind` | 1 | 純粋1 |
| `leave` | 1 | 副作用1 |
| `literal` | 1 | 純粋1 |
| `may` | 1 | 純粋1 |
| `merge` | 1 | 外側を書き換え1 |
| `mix` | 1 | 純粋1 |
| `never` | 1 | 純粋1 |
| `object` | 1 | 純粋1 |
| `ok` | 1 | 純粋1 |
| `optional` | 1 | 純粋1 |
| `or` | 1 | 純粋1 |
| `paginate` | 1 | 純粋1 |
| `picked` | 1 | 純粋1 |
| `put` | 1 | 純粋1 |
| `rank` | 1 | 純粋1 |
| `refine` | 1 | 純粋1 |
| `remember` | 1 | 純粋1 |
| `replace` | 1 | 純粋1 |
| `scramble` | 1 | 純粋1 |
| `sensed` | 1 | 純粋1 |
| `set` | 1 | 副作用(間接)1 |
| `show` | 1 | 画面の状態1 |
| `skip` | 1 | 画面の状態1 |
| `steal` | 1 | 純粋1 |
| `step` | 1 | 純粋1 |
| `throw` | 1 | 純粋1 |
| `toggle` | 1 | 純粋1 |
| `trace` | 1 | 純粋1 |
| `unknown` | 1 | 純粋1 |
| `usable` | 1 | 純粋1 |
| `wield` | 1 | 純粋1 |

## 表の項目(11)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `aquator` | 純粋 |  | `-` | 表の項目(ON_HIT_EFFECTS) | [src/game/enemies/enemyAttack.ts:73](../src/game/enemies/enemyAttack.ts#L73) |
| `vampire` | 純粋 |  | `-` | 表の項目(ON_HIT_EFFECTS) | [src/game/enemies/enemyAttack.ts:81](../src/game/enemies/enemyAttack.ts#L81) |
| `wraith` | 純粋 |  | `-` | 表の項目(ON_HIT_EFFECTS) | [src/game/enemies/enemyAttack.ts:83](../src/game/enemies/enemyAttack.ts#L83) |
| `scorpion` | 純粋 |  | `-` | 表の項目(ON_HIT_EFFECTS) | [src/game/enemies/enemyAttack.ts:85](../src/game/enemies/enemyAttack.ts#L85) |
| `trapdoor` | 純粋 |  | `-` | 表の項目(TRAP_SIDE_EFFECTS) | [src/game/traps/trapEffects.ts:75](../src/game/traps/trapEffects.ts#L75) |
| `teleport` | 純粋 |  | `-` | 表の項目(TRAP_SIDE_EFFECTS) | [src/game/traps/trapEffects.ts:76](../src/game/traps/trapEffects.ts#L76) |
| `bear` | 純粋 |  | `-` | 表の項目(TRAP_SIDE_EFFECTS) | [src/game/traps/trapEffects.ts:78](../src/game/traps/trapEffects.ts#L78) |
| `rust` | 純粋 |  | `-` | 表の項目(TRAP_SIDE_EFFECTS) | [src/game/traps/trapEffects.ts:90](../src/game/traps/trapEffects.ts#L90) |
| `dart` | 純粋 |  | `-` | 表の項目(TRAP_SIDE_EFFECTS) | [src/game/traps/trapEffects.ts:99](../src/game/traps/trapEffects.ts#L99) |
| `arrow` | 純粋 |  | `-` | 表の項目(TRAP_SIDE_EFFECTS) | [src/game/traps/trapEffects.ts:100](../src/game/traps/trapEffects.ts#L100) |
| `mysterious` | 純粋 |  | `-` | 表の項目(TRAP_SIDE_EFFECTS) | [src/game/traps/trapEffects.ts:102](../src/game/traps/trapEffects.ts#L102) |

## 一覧(動詞ごと)

### `format` (185)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `formatAppearanceName` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/en/appearanceNames.ts:79](../src/shell/i18n/en/appearanceNames.ts#L79) |
| `formatAppearanceName` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/ja/appearanceNames.ts:77](../src/shell/i18n/ja/appearanceNames.ts#L77) |
| `formatAppearanceName` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/zh-hans/appearanceNames.ts:74](../src/shell/i18n/zh-hans/appearanceNames.ts#L74) |
| `formatAppearanceName` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/zh-hant/appearanceNames.ts:74](../src/shell/i18n/zh-hant/appearanceNames.ts#L74) |
| `formatArmorBonus` | 純粋 |  | `-` | ファイル内 | [src/shell/i18n/zh-hans/inventoryText.ts:35](../src/shell/i18n/zh-hans/inventoryText.ts#L35) |
| `formatArmorBonus` | 純粋 |  | `-` | ファイル内 | [src/shell/i18n/zh-hant/inventoryText.ts:35](../src/shell/i18n/zh-hant/inventoryText.ts#L35) |
| `formatArmorNote` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/equipmentSection.ts:32](../src/shell/catalog/equipmentSection.ts#L32) |
| `formatAttacks` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:30](../src/shell/catalog/catalog.ts#L30) |
| `formatBlanks` | 純粋 |  | `string` | 内側(buildTombstoneRows) | [src/shell/screens/gameEnd/tombstone.ts:86](../src/shell/screens/gameEnd/tombstone.ts#L86) |
| `formatBlocks` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/catalog/catalogHtml.ts:50](../src/shell/catalog/catalogHtml.ts#L50) |
| `formatCatalogPageTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/textPageText.ts:23](../src/shell/i18n/en/textPageText.ts#L23) |
| `formatCatalogPageTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/textPageText.ts:24](../src/shell/i18n/ja/textPageText.ts#L24) |
| `formatCatalogPageTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/textPageText.ts:23](../src/shell/i18n/zh-hans/textPageText.ts#L23) |
| `formatCatalogPageTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/textPageText.ts:23](../src/shell/i18n/zh-hant/textPageText.ts#L23) |
| `formatCenteredRevealedText` | 純粋 |  | `string` | 公開 | [src/shell/screens/gameEnd/reveal.ts:65](../src/shell/screens/gameEnd/reveal.ts#L65) |
| `formatDeathMessage` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameNames.ts:172](../src/shell/i18n/en/gameNames.ts#L172) |
| `formatDeathMessage` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/gameNames.ts:164](../src/shell/i18n/ja/gameNames.ts#L164) |
| `formatDeathMessage` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/gameNames.ts:161](../src/shell/i18n/zh-hans/gameNames.ts#L161) |
| `formatDeathMessage` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/gameNames.ts:161](../src/shell/i18n/zh-hant/gameNames.ts#L161) |
| `formatDeathPhrase` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameEndText.ts:24](../src/shell/i18n/en/gameEndText.ts#L24) |
| `formatDeathPhrase` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/gameEndText.ts:25](../src/shell/i18n/ja/gameEndText.ts#L25) |
| `formatDeathPhrase` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/gameEndText.ts:25](../src/shell/i18n/zh-hans/gameEndText.ts#L25) |
| `formatDeathPhrase` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/gameEndText.ts:25](../src/shell/i18n/zh-hant/gameEndText.ts#L25) |
| `formatDice` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/equipmentSection.ts:21](../src/shell/catalog/equipmentSection.ts#L21) |
| `formatDirectionPrompt` | 純粋 |  | `string` | 公開 | [src/shell/inventory/inventoryOverlay.tsx:133](../src/shell/inventory/inventoryOverlay.tsx#L133) |
| `formatDungeonEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/dungeonEventMessages.ts:90](../src/shell/i18n/en/dungeonEventMessages.ts#L90) |
| `formatDungeonEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/dungeonEventMessages.ts:55](../src/shell/i18n/ja/dungeonEventMessages.ts#L55) |
| `formatDungeonEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/dungeonEventMessages.ts:51](../src/shell/i18n/zh-hans/dungeonEventMessages.ts#L51) |
| `formatDungeonEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/dungeonEventMessages.ts:51](../src/shell/i18n/zh-hant/dungeonEventMessages.ts#L51) |
| `formatEnemyName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameNames.ts:49](../src/shell/i18n/en/gameNames.ts#L49) |
| `formatEnemyName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/gameNames.ts:47](../src/shell/i18n/ja/gameNames.ts#L47) |
| `formatEnemyName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/gameNames.ts:47](../src/shell/i18n/zh-hans/gameNames.ts#L47) |
| `formatEnemyName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/gameNames.ts:47](../src/shell/i18n/zh-hant/gameNames.ts#L47) |
| `formatEntryCount` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/textPageText.ts:27](../src/shell/i18n/en/textPageText.ts#L27) |
| `formatEntryCount` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/textPageText.ts:28](../src/shell/i18n/ja/textPageText.ts#L28) |
| `formatEntryCount` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/textPageText.ts:27](../src/shell/i18n/zh-hans/textPageText.ts#L27) |
| `formatEntryCount` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/textPageText.ts:27](../src/shell/i18n/zh-hant/textPageText.ts#L27) |
| `formatEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/eventMessages.ts:177](../src/shell/i18n/en/eventMessages.ts#L177) |
| `formatEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/eventMessages.ts:24](../src/shell/i18n/ja/eventMessages.ts#L24) |
| `formatEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/eventMessages.ts:16](../src/shell/i18n/zh-hans/eventMessages.ts#L16) |
| `formatEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/eventMessages.ts:16](../src/shell/i18n/zh-hant/eventMessages.ts#L16) |
| `formatEventText` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/en/eventMessages.ts:17](../src/shell/i18n/en/eventMessages.ts#L17) |
| `formatFloorArrivalName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/messages.ts:5](../src/shell/i18n/en/messages.ts#L5) |
| `formatFloorArrivalName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/messages.ts:9](../src/shell/i18n/ja/messages.ts#L9) |
| `formatFloorArrivalName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/messages.ts:7](../src/shell/i18n/zh-hans/messages.ts#L7) |
| `formatFloorArrivalName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/messages.ts:7](../src/shell/i18n/zh-hant/messages.ts#L7) |
| `formatFloorLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/statusText.ts:15](../src/shell/i18n/en/statusText.ts#L15) |
| `formatFloorLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/statusText.ts:19](../src/shell/i18n/ja/statusText.ts#L19) |
| `formatFloorLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/statusText.ts:15](../src/shell/i18n/zh-hans/statusText.ts#L15) |
| `formatFloorLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/statusText.ts:15](../src/shell/i18n/zh-hant/statusText.ts#L15) |
| `formatFloorRange` | 純粋 |  | `-` | メソッド | [src/shell/i18n/en/catalog/catalogText.ts:44](../src/shell/i18n/en/catalog/catalogText.ts#L44) |
| `formatFloorRange` | 純粋 |  | `-` | メソッド | [src/shell/i18n/ja/catalog/catalogText.ts:45](../src/shell/i18n/ja/catalog/catalogText.ts#L45) |
| `formatFloorRange` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hans/catalog/catalogText.ts:44](../src/shell/i18n/zh-hans/catalog/catalogText.ts#L44) |
| `formatFloorRange` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hant/catalog/catalogText.ts:44](../src/shell/i18n/zh-hant/catalog/catalogText.ts#L44) |
| `formatGlyphForTerminal` | 純粋 |  | `string` | 公開 | [src/renderer/terminalProfile.ts:45](../src/renderer/terminalProfile.ts#L45) |
| `formatGold` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameEndText.ts:50](../src/shell/i18n/en/gameEndText.ts#L50) |
| `formatGold` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/gameEndText.ts:49](../src/shell/i18n/ja/gameEndText.ts#L49) |
| `formatGold` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/gameEndText.ts:49](../src/shell/i18n/zh-hans/gameEndText.ts#L49) |
| `formatGold` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/gameEndText.ts:49](../src/shell/i18n/zh-hant/gameEndText.ts#L49) |
| `formatHeldItemLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/inventoryText.ts:66](../src/shell/i18n/en/inventoryText.ts#L66) |
| `formatHeldItemLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/inventoryText.ts:39](../src/shell/i18n/ja/inventoryText.ts#L39) |
| `formatHeldItemLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/inventoryText.ts:43](../src/shell/i18n/zh-hans/inventoryText.ts#L43) |
| `formatHeldItemLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/inventoryText.ts:43](../src/shell/i18n/zh-hant/inventoryText.ts#L43) |
| `formatHeldItemName` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/en/inventoryText.ts:37](../src/shell/i18n/en/inventoryText.ts#L37) |
| `formatHurl` | 純粋 |  | `-` | メソッド | [src/shell/i18n/en/catalog/catalogText.ts:88](../src/shell/i18n/en/catalog/catalogText.ts#L88) |
| `formatHurl` | 純粋 |  | `-` | メソッド | [src/shell/i18n/ja/catalog/catalogText.ts:89](../src/shell/i18n/ja/catalog/catalogText.ts#L89) |
| `formatHurl` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hans/catalog/catalogText.ts:79](../src/shell/i18n/zh-hans/catalog/catalogText.ts#L79) |
| `formatHurl` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hant/catalog/catalogText.ts:79](../src/shell/i18n/zh-hant/catalog/catalogText.ts#L79) |
| `formatInline` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:24](../src/shell/catalog/catalogHtml.ts#L24) |
| `formatInventoryTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/inventoryText.ts:23](../src/shell/i18n/en/inventoryText.ts#L23) |
| `formatInventoryTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/inventoryText.ts:25](../src/shell/i18n/ja/inventoryText.ts#L25) |
| `formatInventoryTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/inventoryText.ts:22](../src/shell/i18n/zh-hans/inventoryText.ts#L22) |
| `formatInventoryTitle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/inventoryText.ts:22](../src/shell/i18n/zh-hant/inventoryText.ts#L22) |
| `formatItemDisplayName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameNames.ts:182](../src/shell/i18n/en/gameNames.ts#L182) |
| `formatItemDisplayName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/gameNames.ts:176](../src/shell/i18n/ja/gameNames.ts#L176) |
| `formatItemDisplayName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/gameNames.ts:167](../src/shell/i18n/zh-hans/gameNames.ts#L167) |
| `formatItemDisplayName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/gameNames.ts:167](../src/shell/i18n/zh-hant/gameNames.ts#L167) |
| `formatItemLabel` | 純粋 |  | `string` | 公開 | [src/shell/inventory/heldItemRows.tsx:28](../src/shell/inventory/heldItemRows.tsx#L28) |
| `formatItemUseEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/itemEventMessages.ts:40](../src/shell/i18n/en/itemEventMessages.ts#L40) |
| `formatItemUseEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/itemEventMessages.ts:46](../src/shell/i18n/ja/itemEventMessages.ts#L46) |
| `formatItemUseEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/itemEventMessages.ts:35](../src/shell/i18n/zh-hans/itemEventMessages.ts#L35) |
| `formatItemUseEvent` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/itemEventMessages.ts:35](../src/shell/i18n/zh-hant/itemEventMessages.ts#L35) |
| `formatItemVerbLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/inventoryText.ts:108](../src/shell/i18n/en/inventoryText.ts#L108) |
| `formatItemVerbLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/inventoryText.ts:95](../src/shell/i18n/ja/inventoryText.ts#L95) |
| `formatItemVerbLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/inventoryText.ts:93](../src/shell/i18n/zh-hans/inventoryText.ts#L93) |
| `formatItemVerbLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/inventoryText.ts:93](../src/shell/i18n/zh-hant/inventoryText.ts#L93) |
| `formatKnownItem` | 純粋 |  | `string` | 内側(formatItemUseEvent) | [src/shell/i18n/en/itemEventMessages.ts:46](../src/shell/i18n/en/itemEventMessages.ts#L46) |
| `formatKnownItemName` | 純粋 |  | `string` | 内側(formatItemUseEvent) | [src/shell/i18n/ja/itemEventMessages.ts:52](../src/shell/i18n/ja/itemEventMessages.ts#L52) |
| `formatKnownItemName` | 純粋 |  | `string` | 内側(formatItemUseEvent) | [src/shell/i18n/zh-hans/itemEventMessages.ts:41](../src/shell/i18n/zh-hans/itemEventMessages.ts#L41) |
| `formatKnownItemName` | 純粋 |  | `string` | 内側(formatItemUseEvent) | [src/shell/i18n/zh-hant/itemEventMessages.ts:41](../src/shell/i18n/zh-hant/itemEventMessages.ts#L41) |
| `formatLanguageLinks` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:88](../src/shell/catalog/catalogHtml.ts#L88) |
| `formatLevelLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/statusText.ts:22](../src/shell/i18n/en/statusText.ts#L22) |
| `formatLevelLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/statusText.ts:26](../src/shell/i18n/ja/statusText.ts#L26) |
| `formatLevelLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/statusText.ts:22](../src/shell/i18n/zh-hans/statusText.ts#L22) |
| `formatLevelLabel` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/statusText.ts:22](../src/shell/i18n/zh-hant/statusText.ts#L22) |
| `formatNameHint` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/titleText.ts:39](../src/shell/i18n/en/titleText.ts#L39) |
| `formatNameHint` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/titleText.ts:37](../src/shell/i18n/ja/titleText.ts#L37) |
| `formatNameHint` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/titleText.ts:37](../src/shell/i18n/zh-hans/titleText.ts#L37) |
| `formatNameHint` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/titleText.ts:37](../src/shell/i18n/zh-hant/titleText.ts#L37) |
| `formatNavigation` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:69](../src/shell/catalog/catalogHtml.ts#L69) |
| `formatNicknamedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/inventoryText.ts:133](../src/shell/i18n/en/inventoryText.ts#L133) |
| `formatNicknamedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/inventoryText.ts:120](../src/shell/i18n/ja/inventoryText.ts#L120) |
| `formatNicknamedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/inventoryText.ts:114](../src/shell/i18n/zh-hans/inventoryText.ts#L114) |
| `formatNicknamedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/inventoryText.ts:114](../src/shell/i18n/zh-hant/inventoryText.ts#L114) |
| `formatPageLabel` | 純粋 |  | `string \| undefined` | ファイル内 | [src/shell/screens/textPages/textPageView.tsx:20](../src/shell/screens/textPages/textPageView.tsx#L20) |
| `formatPayloadItem` | 純粋 |  | `string` | 内側(formatItemUseEvent) | [src/shell/i18n/en/itemEventMessages.ts:50](../src/shell/i18n/en/itemEventMessages.ts#L50) |
| `formatPlayerStrength` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/statusText.ts:18](../src/shell/i18n/en/statusText.ts#L18) |
| `formatPlayerStrength` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/statusText.ts:22](../src/shell/i18n/ja/statusText.ts#L22) |
| `formatPlayerStrength` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/statusText.ts:18](../src/shell/i18n/zh-hans/statusText.ts#L18) |
| `formatPlayerStrength` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/statusText.ts:18](../src/shell/i18n/zh-hant/statusText.ts#L18) |
| `formatQuitNotice` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/i18n/en/gameEndText.ts:59](../src/shell/i18n/en/gameEndText.ts#L59) |
| `formatQuitNotice` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/i18n/ja/gameEndText.ts:58](../src/shell/i18n/ja/gameEndText.ts#L58) |
| `formatQuitNotice` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/i18n/zh-hans/gameEndText.ts:58](../src/shell/i18n/zh-hans/gameEndText.ts#L58) |
| `formatQuitNotice` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/i18n/zh-hant/gameEndText.ts:58](../src/shell/i18n/zh-hant/gameEndText.ts#L58) |
| `formatRankingHeader` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingText.ts:25](../src/shell/ranking/rankingText.ts#L25) |
| `formatRankingLine` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingText.ts:37](../src/shell/ranking/rankingText.ts#L37) |
| `formatRankMark` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingGlyphs.ts:39](../src/shell/ranking/rankingGlyphs.ts#L39) |
| `formatReplayNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/systemMessages.ts:33](../src/shell/i18n/en/systemMessages.ts#L33) |
| `formatReplayNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/systemMessages.ts:32](../src/shell/i18n/ja/systemMessages.ts#L32) |
| `formatReplayNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/systemMessages.ts:30](../src/shell/i18n/zh-hans/systemMessages.ts#L30) |
| `formatReplayNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/systemMessages.ts:30](../src/shell/i18n/zh-hant/systemMessages.ts#L30) |
| `formatRevealedText` | 純粋 |  | `string` | 公開 | [src/shell/screens/gameEnd/reveal.ts:47](../src/shell/screens/gameEnd/reveal.ts#L47) |
| `formatRow` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/textPages/manualPages.ts:27](../src/shell/screens/textPages/manualPages.ts#L27) |
| `formatRowLabel` | 純粋 |  | `string` | ファイル内 | [src/shell/inventory/heldItemRows.tsx:42](../src/shell/inventory/heldItemRows.tsx#L42) |
| `formatRunEnd` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameEndText.ts:36](../src/shell/i18n/en/gameEndText.ts#L36) |
| `formatRunEnd` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/gameEndText.ts:35](../src/shell/i18n/ja/gameEndText.ts#L35) |
| `formatRunEnd` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/gameEndText.ts:35](../src/shell/i18n/zh-hans/gameEndText.ts#L35) |
| `formatRunEnd` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/gameEndText.ts:35](../src/shell/i18n/zh-hant/gameEndText.ts#L35) |
| `formatSaleLine` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/gameEnd/salesPage.tsx:23](../src/shell/screens/gameEnd/salesPage.tsx#L23) |
| `formatSalesTotal` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameEndText.ts:74](../src/shell/i18n/en/gameEndText.ts#L74) |
| `formatSalesTotal` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/gameEndText.ts:73](../src/shell/i18n/ja/gameEndText.ts#L73) |
| `formatSalesTotal` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/gameEndText.ts:73](../src/shell/i18n/zh-hans/gameEndText.ts#L73) |
| `formatSalesTotal` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/gameEndText.ts:73](../src/shell/i18n/zh-hant/gameEndText.ts#L73) |
| `formatScoreSummary` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/messages.ts:9](../src/shell/i18n/en/messages.ts#L9) |
| `formatScoreSummary` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/messages.ts:20](../src/shell/i18n/ja/messages.ts#L20) |
| `formatScoreSummary` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/messages.ts:18](../src/shell/i18n/zh-hans/messages.ts#L18) |
| `formatScoreSummary` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/messages.ts:18](../src/shell/i18n/zh-hant/messages.ts#L18) |
| `formatSectionHead` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/catalog/catalogText.ts:129](../src/shell/catalog/catalogText.ts#L129) |
| `formatSectionLine` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/textPages/textPage.tsx:82](../src/shell/screens/textPages/textPage.tsx#L82) |
| `formatSeedNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/systemMessages.ts:44](../src/shell/i18n/en/systemMessages.ts#L44) |
| `formatSeedNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/systemMessages.ts:43](../src/shell/i18n/ja/systemMessages.ts#L43) |
| `formatSeedNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/systemMessages.ts:41](../src/shell/i18n/zh-hans/systemMessages.ts#L41) |
| `formatSeedNotice` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/systemMessages.ts:41](../src/shell/i18n/zh-hant/systemMessages.ts#L41) |
| `formatSignedBonus` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/inventoryText.ts:27](../src/shell/i18n/en/inventoryText.ts#L27) |
| `formatSignedBonus` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/inventoryText.ts:29](../src/shell/i18n/ja/inventoryText.ts#L29) |
| `formatSignedBonus` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/inventoryText.ts:26](../src/shell/i18n/zh-hans/inventoryText.ts#L26) |
| `formatSignedBonus` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/inventoryText.ts:26](../src/shell/i18n/zh-hant/inventoryText.ts#L26) |
| `formatSpawn` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/en/catalog/catalogText.ts:19](../src/shell/i18n/en/catalog/catalogText.ts#L19) |
| `formatSpawn` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/ja/catalog/catalogText.ts:20](../src/shell/i18n/ja/catalog/catalogText.ts#L20) |
| `formatSpawn` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/zh-hans/catalog/catalogText.ts:19](../src/shell/i18n/zh-hans/catalog/catalogText.ts#L19) |
| `formatSpawn` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/zh-hant/catalog/catalogText.ts:19](../src/shell/i18n/zh-hant/catalog/catalogText.ts#L19) |
| `formatSpawnShare` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/equipmentSection.ts:24](../src/shell/catalog/equipmentSection.ts#L24) |
| `formatStack` | 純粋 |  | `-` | メソッド | [src/shell/i18n/en/catalog/catalogText.ts:92](../src/shell/i18n/en/catalog/catalogText.ts#L92) |
| `formatStack` | 純粋 |  | `-` | メソッド | [src/shell/i18n/ja/catalog/catalogText.ts:93](../src/shell/i18n/ja/catalog/catalogText.ts#L93) |
| `formatStack` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hans/catalog/catalogText.ts:83](../src/shell/i18n/zh-hans/catalog/catalogText.ts#L83) |
| `formatStack` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hant/catalog/catalogText.ts:83](../src/shell/i18n/zh-hant/catalog/catalogText.ts#L83) |
| `formatStairsHint` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/en/systemMessages.ts:87](../src/shell/i18n/en/systemMessages.ts#L87) |
| `formatStairsHint` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/ja/systemMessages.ts:86](../src/shell/i18n/ja/systemMessages.ts#L86) |
| `formatStairsHint` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/zh-hans/systemMessages.ts:77](../src/shell/i18n/zh-hans/systemMessages.ts#L77) |
| `formatStairsHint` | 純粋 |  | `string \| undefined` | 公開 | [src/shell/i18n/zh-hant/systemMessages.ts:77](../src/shell/i18n/zh-hant/systemMessages.ts#L77) |
| `formatStones` | 純粋 |  | `string` | 内側(buildTombstoneRows) | [src/shell/screens/gameEnd/tombstone.ts:85](../src/shell/screens/gameEnd/tombstone.ts#L85) |
| `formatTable` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:33](../src/shell/catalog/catalogHtml.ts#L33) |
| `formatTable` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/i18n/glossary.ts:67](../src/shell/i18n/glossary.ts#L67) |
| `formatTasteText` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/en/itemEventMessages.ts:32](../src/shell/i18n/en/itemEventMessages.ts#L32) |
| `formatTasteText` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/ja/itemEventMessages.ts:34](../src/shell/i18n/ja/itemEventMessages.ts#L34) |
| `formatTasteText` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/zh-hans/itemEventMessages.ts:27](../src/shell/i18n/zh-hans/itemEventMessages.ts#L27) |
| `formatTasteText` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/zh-hant/itemEventMessages.ts:27](../src/shell/i18n/zh-hant/itemEventMessages.ts#L27) |
| `formatTerminalTooSmall` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/titleText.ts:43](../src/shell/i18n/en/titleText.ts#L43) |
| `formatTerminalTooSmall` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/titleText.ts:41](../src/shell/i18n/ja/titleText.ts#L41) |
| `formatTerminalTooSmall` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/titleText.ts:41](../src/shell/i18n/zh-hans/titleText.ts#L41) |
| `formatTerminalTooSmall` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/titleText.ts:41](../src/shell/i18n/zh-hant/titleText.ts#L41) |
| `formatTrapHurt` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/en/dungeonEventMessages.ts:51](../src/shell/i18n/en/dungeonEventMessages.ts#L51) |
| `formatTrapSprung` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/en/dungeonEventMessages.ts:68](../src/shell/i18n/en/dungeonEventMessages.ts#L68) |
| `formatTwinNote` | 純粋 |  | `-` | メソッド | [src/shell/i18n/en/catalog/catalogText.ts:101](../src/shell/i18n/en/catalog/catalogText.ts#L101) |
| `formatTwinNote` | 純粋 |  | `-` | メソッド | [src/shell/i18n/ja/catalog/catalogText.ts:102](../src/shell/i18n/ja/catalog/catalogText.ts#L102) |
| `formatTwinNote` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hans/catalog/catalogText.ts:92](../src/shell/i18n/zh-hans/catalog/catalogText.ts#L92) |
| `formatTwinNote` | 純粋 |  | `-` | メソッド | [src/shell/i18n/zh-hant/catalog/catalogText.ts:92](../src/shell/i18n/zh-hant/catalog/catalogText.ts#L92) |
| `formatUnidentifiedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/appearanceNames.ts:107](../src/shell/i18n/en/appearanceNames.ts#L107) |
| `formatUnidentifiedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/ja/appearanceNames.ts:110](../src/shell/i18n/ja/appearanceNames.ts#L110) |
| `formatUnidentifiedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hans/appearanceNames.ts:98](../src/shell/i18n/zh-hans/appearanceNames.ts#L98) |
| `formatUnidentifiedName` | 純粋 |  | `string` | 公開 | [src/shell/i18n/zh-hant/appearanceNames.ts:98](../src/shell/i18n/zh-hant/appearanceNames.ts#L98) |
| `formatWeaponBonus` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/en/inventoryText.ts:30](../src/shell/i18n/en/inventoryText.ts#L30) |
| `formatWeaponBonus` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/zh-hans/inventoryText.ts:29](../src/shell/i18n/zh-hans/inventoryText.ts#L29) |
| `formatWeaponBonus` | 純粋 |  | `string` | ファイル内 | [src/shell/i18n/zh-hant/inventoryText.ts:29](../src/shell/i18n/zh-hant/inventoryText.ts#L29) |
| `formatWithArticle` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameNames.ts:149](../src/shell/i18n/en/gameNames.ts#L149) |

### `derive` (125)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `deriveActionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:303](../src/game/nextTurnState.ts#L303) |
| `deriveAdjacentActionResult` | 純粋 |  | `EnemyActionResult` | 公開 | [src/game/enemies/turn/adjacentAction.ts:166](../src/game/enemies/turn/adjacentAction.ts#L166) |
| `deriveAmuletPickupState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/pickups.ts:83](../src/game/items/inventory/pickups.ts#L83) |
| `deriveArmorRust` | 純粋 |  | `ArmorRust` | 公開 | [src/game/items/equipment/armorRust.ts:24](../src/game/items/equipment/armorRust.ts#L24) |
| `deriveAscentState` | 純粋 |  | `GameState` | 公開 | [src/game/floor/transitions.ts:112](../src/game/floor/transitions.ts#L112) |
| `deriveBlindnessCuredState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/potions/healing.ts:10](../src/game/items/potions/healing.ts#L10) |
| `deriveBoltState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:47](../src/game/items/wands/boltWands.ts#L47) |
| `deriveCarriedItemsDropState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/deathDrops.ts:73](../src/game/enemies/deathDrops.ts#L73) |
| `deriveChaseMovementResult` | 純粋 |  | `EnemyMovementResult` | 公開 | [src/game/enemies/turn/enemyMovement.ts:86](../src/game/enemies/turn/enemyMovement.ts#L86) |
| `deriveChaseOrBiteResult` | 純粋 |  | `EnemyActionResult` | ファイル内 | [src/game/enemies/turn/action.ts:132](../src/game/enemies/turn/action.ts#L132) |
| `deriveCountdownTickState` | 純粋 |  | `GameState` | ファイル内 | [src/game/turnEnd/statusCountdowns.ts:47](../src/game/turnEnd/statusCountdowns.ts#L47) |
| `deriveCurseBlockedState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/equipment/equipment.ts:32](../src/game/items/equipment/equipment.ts#L32) |
| `deriveDartPoisonState` | 純粋 |  | `GameState` | ファイル内 | [src/game/traps/trapEffects.ts:50](../src/game/traps/trapEffects.ts#L50) |
| `deriveDashSession` | 純粋 |  | `Session` | 公開 | [src/shell/dash.ts:159](../src/shell/dash.ts#L159) |
| `deriveDescentState` | 純粋 |  | `GameState` | 公開 | [src/game/floor/transitions.ts:95](../src/game/floor/transitions.ts#L95) |
| `deriveDiceAttackResult` | 純粋 |  | `DiceAttackResult` | ファイル内 | [src/game/enemies/turn/adjacentAction.ts:123](../src/game/enemies/turn/adjacentAction.ts#L123) |
| `deriveDragonFlameResult` | 純粋 |  | `DragonFlameResult` | 公開 | [src/game/enemies/abilities/dragonFlame.ts:32](../src/game/enemies/abilities/dragonFlame.ts#L32) |
| `deriveEnemyActionResult` | 純粋 |  | `EnemyActionResult` | 公開 | [src/game/enemies/turn/action.ts:33](../src/game/enemies/turn/action.ts#L33) |
| `deriveEnemyAttackResult` | 純粋 |  | `EnemyAttackResult` | 公開 | [src/game/enemies/enemyAttack.ts:125](../src/game/enemies/enemyAttack.ts#L125) |
| `deriveEnemyHitState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/combat.ts:34](../src/game/combat/combat.ts#L34) |
| `deriveEnemyMovementResult` | 純粋 |  | `EnemyMovementResult` | 公開 | [src/game/enemies/turn/enemyMovement.ts:183](../src/game/enemies/turn/enemyMovement.ts#L183) |
| `deriveEnemyPickupsState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/enemyPack.ts:88](../src/game/enemies/enemyPack.ts#L88) |
| `deriveEnemyTeleportState` | 純粋 |  | `GameState` | 公開 | [src/game/teleport.ts:76](../src/game/teleport.ts#L76) |
| `deriveEnemyTurnResult` | 純粋 |  | `EnemyTurnResult` | 公開 | [src/game/enemies/turn/enemySpeed.ts:42](../src/game/enemies/turn/enemySpeed.ts#L42) |
| `deriveEnemyTurnState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/enemies.ts:31](../src/game/enemies/enemies.ts#L31) |
| `deriveExperienceGainState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/experience.ts:47](../src/game/combat/experience.ts#L47) |
| `deriveExploredState` | 純粋 |  | `GameState` | 公開 | [src/game/vision.ts:62](../src/game/vision.ts#L62) |
| `deriveFlameFlightProgress` | 純粋 |  | `EnemyTurnProgress` | 公開 | [src/game/enemies/abilities/dragonFlameFlight.ts:52](../src/game/enemies/abilities/dragonFlameFlight.ts#L52) |
| `deriveFlameStrikesState` | 純粋 |  | `GameState` | ファイル内 | [src/game/enemies/enemies.ts:174](../src/game/enemies/enemies.ts#L174) |
| `deriveFleeingTheftResult` | 純粋 |  | `FleeingTheftResult` | 公開 | [src/game/enemies/abilities/enemyFlee.ts:85](../src/game/enemies/abilities/enemyFlee.ts#L85) |
| `deriveFloorTransitionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/floor/transitions.ts:20](../src/game/floor/transitions.ts#L20) |
| `deriveFloorTurnCounterTickState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:183](../src/game/nextTurnState.ts#L183) |
| `deriveFlytrapAttackResult` | 純粋 |  | `FlytrapAttackResult` | 公開 | [src/game/enemies/abilities/flytrapHold.ts:24](../src/game/enemies/abilities/flytrapHold.ts#L24) |
| `deriveGatedSession` | 純粋 |  | `GatedSession` | 公開 | [src/shell/restInterruption.ts:50](../src/shell/restInterruption.ts#L50) |
| `deriveGoldPickupState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/pickups.ts:106](../src/game/items/inventory/pickups.ts#L106) |
| `deriveHastePotionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/potions/potions.ts:28](../src/game/items/potions/potions.ts#L28) |
| `deriveHealingPotionState` | 純粋 |  | `GameState` | 公開 | [src/game/items/potions/healing.ts:23](../src/game/items/potions/healing.ts#L23) |
| `deriveHungerTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/hunger.ts:85](../src/game/turnEnd/hunger.ts#L85) |
| `deriveIceMonsterAttackResult` | 純粋 |  | `IceMonsterAttackResult` | 公開 | [src/game/enemies/abilities/iceMonsterFreeze.ts:27](../src/game/enemies/abilities/iceMonsterFreeze.ts#L27) |
| `deriveIntendedActionResult` | 純粋 |  | `EnemyActionResult` | ファイル内 | [src/game/enemies/turn/action.ts:89](../src/game/enemies/turn/action.ts#L89) |
| `deriveItemActionState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:229](../src/game/nextTurnState.ts#L229) |
| `deriveItemDropState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/drop.ts:58](../src/game/items/inventory/drop.ts#L58) |
| `deriveItemEffectState` | 純粋 |  | `GameState` | 公開 | [src/game/items/itemEffect.ts:60](../src/game/items/itemEffect.ts#L60) |
| `deriveItemNicknameState` | 純粋 |  | `GameState` | 公開 | [src/game/items/nicknames.ts:68](../src/game/items/nicknames.ts#L68) |
| `deriveItemPickupState` | 純粋 |  | `GameState` | 公開 | [src/game/items/inventory/pickups.ts:23](../src/game/items/inventory/pickups.ts#L23) |
| `deriveLevelsGainedState` | 純粋 |  | `GameState` | ファイル内 | [src/game/combat/experience.ts:15](../src/game/combat/experience.ts#L15) |
| `deriveLevelUpState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/experience.ts:71](../src/game/combat/experience.ts#L71) |
| `deriveLookWakeState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/wakeMonster.ts:151](../src/game/enemies/wakeMonster.ts#L151) |
| `deriveLoot` | 純粋 |  | `ReadonlyMap<string, LootKind>` | ファイル内 | [src/bot/perception/knowledge.ts:48](../src/bot/perception/knowledge.ts#L48) |
| `deriveMagicDetectionPotionState` | 純粋 |  | `GameState` | 公開 | [src/game/items/potions/magicDetection.ts:24](../src/game/items/potions/magicDetection.ts#L24) |
| `deriveMagicMissileWandStrikeState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:66](../src/game/items/wands/wands.ts#L66) |
| `deriveMedusaGazeResult` | 純粋 |  | `MedusaGazeResult` | 公開 | [src/game/enemies/abilities/medusaGaze.ts:26](../src/game/enemies/abilities/medusaGaze.ts#L26) |
| `deriveMissedArrowDropState` | 純粋 |  | `GameState` | ファイル内 | [src/game/traps/trapEffects.ts:17](../src/game/traps/trapEffects.ts#L17) |
| `deriveMissileLandingState` | 純粋 |  | `GameState` | 公開 | [src/game/items/missileLanding.ts:46](../src/game/items/missileLanding.ts#L46) |
| `deriveMoveOutcome` | 純粋 |  | `MoveOutcome` | ファイル内 | [src/game/nextTurnState.ts:112](../src/game/nextTurnState.ts#L112) |
| `deriveNextBotKnowledge` | 純粋 |  | `BotKnowledge` | 公開 | [src/bot/perception/knowledge.ts:84](../src/bot/perception/knowledge.ts#L84) |
| `deriveNextBotMemory` | 純粋 |  | `BotMemory` | 公開 | [src/bot/memory.ts:92](../src/bot/memory.ts#L92) |
| `deriveNextReplayPlayback` | 純粋 |  | `ReplayPlayback` | 公開 | [src/shell/screens/replay/replayPlayback.ts:41](../src/shell/screens/replay/replayPlayback.ts#L41) |
| `deriveNextSession` | 純粋 |  | `Session` | 公開 | [src/shell/session.ts:51](../src/shell/session.ts#L51) |
| `deriveNextTurnState` | 純粋 |  | `GameState` | 公開 | [src/game/nextTurnState.ts:426](../src/game/nextTurnState.ts#L426) |
| `derivePlayerAttackState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/combat.ts:122](../src/game/combat/combat.ts#L122) |
| `derivePlayerTurnEndState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:215](../src/game/nextTurnState.ts#L215) |
| `derivePoisonDrain` | 純粋 |  | `PoisonDrain` | 公開 | [src/game/combat/strength.ts:49](../src/game/combat/strength.ts#L49) |
| `deriveRandomTeleportState` | 純粋 |  | `GameState` | 公開 | [src/game/teleport.ts:43](../src/game/teleport.ts#L43) |
| `deriveRegenerationTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/regeneration.ts:25](../src/game/turnEnd/regeneration.ts#L25) |
| `deriveReplayPlayback` | 純粋 |  | `ReplayPlayback` | 公開 | [src/shell/screens/replay/replayPlayback.ts:63](../src/shell/screens/replay/replayPlayback.ts#L63) |
| `deriveRingRemovalState` | 純粋 |  | `GameState` | ファイル内 | [src/game/items/rings/rings.ts:37](../src/game/items/rings/rings.ts#L37) |
| `deriveRoomEntryWakeState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/wakeMonster.ts:126](../src/game/enemies/wakeMonster.ts#L126) |
| `deriveScrollWastedState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:29](../src/game/items/equipment/equipmentScrolls.ts#L29) |
| `deriveSearchingRingTickState` | 純粋 |  | `GameState` | 公開 | [src/game/search.ts:88](../src/game/search.ts#L88) |
| `deriveSearchState` | 純粋 |  | `GameState` | 公開 | [src/game/search.ts:31](../src/game/search.ts#L31) |
| `deriveSeenEnemies` | 純粋 |  | `readonly SeenEnemy[]` | 公開 | [src/bot/perception/enemySightings.ts:93](../src/bot/perception/enemySightings.ts#L93) |
| `deriveStairsState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:279](../src/game/nextTurnState.ts#L279) |
| `deriveStarvationTurnState` | 純粋 |  | `GameState` | ファイル内 | [src/game/turnEnd/hunger.ts:34](../src/game/turnEnd/hunger.ts#L34) |
| `deriveStateWithEvents` | 純粋 |  | `GameState` | 公開 | [src/game/events.ts:926](../src/game/events.ts#L926) |
| `deriveStatusCountdownTicksState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/statusCountdowns.ts:70](../src/game/turnEnd/statusCountdowns.ts#L70) |
| `deriveStrengthChangeState` | 純粋 |  | `GameState` | 公開 | [src/game/combat/strength.ts:96](../src/game/combat/strength.ts#L96) |
| `deriveTeleportationRingTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/ringTeleport.ts:14](../src/game/turnEnd/ringTeleport.ts#L14) |
| `deriveThiefGoldDropState` | 純粋 |  | `GameState` | 公開 | [src/game/enemies/deathDrops.ts:100](../src/game/enemies/deathDrops.ts#L100) |
| `deriveThrowItemState` | 純粋 |  | `GameState` | 公開 | [src/game/items/throw.ts:66](../src/game/items/throw.ts#L66) |
| `deriveThrowShortcutState` | 純粋 |  | `GameState` | 公開 | [src/game/items/throwShortcut.ts:15](../src/game/items/throwShortcut.ts#L15) |
| `deriveTimedPotionState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/statusCountdowns.ts:137](../src/game/turnEnd/statusCountdowns.ts#L137) |
| `deriveToggleArmorEquipState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipment.ts:127](../src/game/items/equipment/equipment.ts#L127) |
| `deriveToggleRingEquipState` | 純粋 |  | `GameState` | 公開 | [src/game/items/rings/rings.ts:71](../src/game/items/rings/rings.ts#L71) |
| `deriveToggleWeaponEquipState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipment.ts:49](../src/game/items/equipment/equipment.ts#L49) |
| `deriveTrapTriggerState` | 純粋 |  | `GameState` | 公開 | [src/game/traps/trapTrigger.ts:58](../src/game/traps/trapTrigger.ts#L58) |
| `deriveTurnEndTicksState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:196](../src/game/nextTurnState.ts#L196) |
| `deriveUseAggravateMonstersScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:149](../src/game/items/scrolls/scrolls.ts#L149) |
| `deriveUseCancellationWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:86](../src/game/items/wands/teleportWands.ts#L86) |
| `deriveUseColdWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:158](../src/game/items/wands/boltWands.ts#L158) |
| `deriveUseConfuseMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:50](../src/game/items/scrolls/scrolls.ts#L50) |
| `deriveUseCreateMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:113](../src/game/items/scrolls/scrolls.ts#L113) |
| `deriveUseDrainLifeWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/drainWand.ts:45](../src/game/items/wands/drainWand.ts#L45) |
| `deriveUseEnchantArmorScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:73](../src/game/items/equipment/equipmentScrolls.ts#L73) |
| `deriveUseEnchantWeaponScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:44](../src/game/items/equipment/equipmentScrolls.ts#L44) |
| `deriveUseFireWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:149](../src/game/items/wands/boltWands.ts#L149) |
| `deriveUseFoodDetectionScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:168](../src/game/items/scrolls/scrolls.ts#L168) |
| `deriveUseFoodState` | 純粋 |  | `GameState` | 公開 | [src/game/items/food.ts:22](../src/game/items/food.ts#L22) |
| `deriveUseHasteMonsterWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:130](../src/game/items/wands/wands.ts#L130) |
| `deriveUseHoldMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:65](../src/game/items/scrolls/scrolls.ts#L65) |
| `deriveUseIdentifyScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/identifyScrolls.ts:60](../src/game/items/scrolls/identifyScrolls.ts#L60) |
| `deriveUseInvisibilityWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:65](../src/game/items/wands/teleportWands.ts#L65) |
| `deriveUseItemState` | 純粋 |  | `GameState` | 公開 | [src/game/items/use.ts:36](../src/game/items/use.ts#L36) |
| `deriveUseLightningWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/boltWands.ts:167](../src/game/items/wands/boltWands.ts#L167) |
| `deriveUseLightWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/lightWand.ts:13](../src/game/items/wands/lightWand.ts#L13) |
| `deriveUseMagicMissileWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:109](../src/game/items/wands/wands.ts#L109) |
| `deriveUseMappingScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:31](../src/game/items/scrolls/scrolls.ts#L31) |
| `deriveUseNothingWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:160](../src/game/items/wands/wands.ts#L160) |
| `deriveUsePolymorphWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/polymorphWand.ts:15](../src/game/items/wands/polymorphWand.ts#L15) |
| `deriveUsePotionState` | 純粋 |  | `GameState` | 公開 | [src/game/items/potions/potions.ts:74](../src/game/items/potions/potions.ts#L74) |
| `deriveUseProtectArmorScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:98](../src/game/items/equipment/equipmentScrolls.ts#L98) |
| `deriveUseRemoveCurseScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/equipment/equipmentScrolls.ts:122](../src/game/items/equipment/equipmentScrolls.ts#L122) |
| `deriveUseScareMonsterScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:182](../src/game/items/scrolls/scrolls.ts#L182) |
| `deriveUseSleepScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:91](../src/game/items/scrolls/scrolls.ts#L91) |
| `deriveUseSlowWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/wands.ts:27](../src/game/items/wands/wands.ts#L27) |
| `deriveUseTeleportScrollState` | 純粋 |  | `GameState` | 公開 | [src/game/items/scrolls/scrolls.ts:23](../src/game/items/scrolls/scrolls.ts#L23) |
| `deriveUseTeleportToWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:33](../src/game/items/wands/teleportWands.ts#L33) |
| `deriveUseTeleportWandState` | 純粋 |  | `GameState` | 公開 | [src/game/items/wands/teleportWands.ts:13](../src/game/items/wands/teleportWands.ts#L13) |
| `deriveVitalityDrainResult` | 純粋 |  | `VitalityDrainResult` | 公開 | [src/game/enemies/abilities/vitalityDrain.ts:61](../src/game/enemies/abilities/vitalityDrain.ts#L61) |
| `deriveWakeRollsState` | 純粋 |  | `GameState` | ファイル内 | [src/game/enemies/wakeMonster.ts:89](../src/game/enemies/wakeMonster.ts#L89) |
| `deriveWandererTickState` | 純粋 |  | `GameState` | 公開 | [src/game/turnEnd/wanderer.ts:73](../src/game/turnEnd/wanderer.ts#L73) |
| `deriveWanderStep` | 純粋 |  | `WanderStep` | 公開 | [src/game/enemies/turn/enemyMovement.ts:139](../src/game/enemies/turn/enemyMovement.ts#L139) |
| `deriveWearArmorState` | 純粋 |  | `GameState` | ファイル内 | [src/game/nextTurnState.ts:255](../src/game/nextTurnState.ts#L255) |
| `deriveXerocRevealResult` | 純粋 |  | `XerocRevealResult` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:103](../src/game/enemies/abilities/xerocDisguise.ts#L103) |
| `deriveXerocUnmaskingResult` | 純粋 |  | `XerocUnmaskingResult` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:62](../src/game/enemies/abilities/xerocDisguise.ts#L62) |

### `is` (123)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `isAction` | 純粋 |  | `value is Action` | ファイル内 | [src/game/format/validateReplay.ts:15](../src/game/format/validateReplay.ts#L15) |
| `isAdjacent` | 純粋 |  | `boolean` | 公開 | [src/game/combat/combat.ts:22](../src/game/combat/combat.ts#L22) |
| `isAppearances` | 純粋 |  | `value is ItemAppearances` | 公開 | [src/game/format/appearanceCheck.ts:59](../src/game/format/appearanceCheck.ts#L59) |
| `isArmorItem` | 純粋 |  | `item is ArmorItem` | ファイル内 | [src/bot/items/equipmentPolicy.ts:16](../src/bot/items/equipmentPolicy.ts#L16) |
| `isAround` | 純粋 |  | `boolean` | ファイル内 | [src/game/search.ts:15](../src/game/search.ts#L15) |
| `isAt` | 純粋 |  | `boolean` | ファイル内 | [src/bot/policy.ts:40](../src/bot/policy.ts#L40) |
| `isAt` | 純粋 |  | `boolean` | 内側(isBareFloor) | [src/game/enemies/deathDrops.ts:31](../src/game/enemies/deathDrops.ts#L31) |
| `isAt` | 純粋 |  | `-` | ファイル内 | [src/shell/dash.ts:24](../src/shell/dash.ts#L24) |
| `isBareFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/deathDrops.ts:30](../src/game/enemies/deathDrops.ts#L30) |
| `isBehind` | 純粋 |  | `boolean` | ファイル内 | [src/shell/dash.ts:65](../src/shell/dash.ts#L65) |
| `isBoltKind` | 純粋 |  | `boolean` | ファイル内 | [src/game/format/eventPayloads.ts:18](../src/game/format/eventPayloads.ts#L18) |
| `isBooleanValue` | 純粋 |  | `value is boolean` | 公開 | [src/game/format/primitives.ts:31](../src/game/format/primitives.ts#L31) |
| `isConsumableKind` | 純粋 |  | `kind is ConsumableKind` | 公開 | [src/game/items/itemShape.ts:41](../src/game/items/itemShape.ts#L41) |
| `isCorridor` | 純粋 |  | `boolean` | 内側(buildPassageMap) | [src/game/floor/passages.ts:78](../src/game/floor/passages.ts#L78) |
| `isCyclingInPlace` | 純粋 |  | `boolean` | 公開 | [src/bot/memory.ts:149](../src/bot/memory.ts#L149) |
| `isDashStopped` | 純粋 |  | `boolean` | 公開 | [src/shell/dash.ts:136](../src/shell/dash.ts#L136) |
| `isDeathCause` | 純粋 |  | `value is DeathCause` | 公開 | [src/game/format/primitives.ts:52](../src/game/format/primitives.ts#L52) |
| `isDescription` | 純粋 |  | `boolean` | 内側(toEntry) | [src/shell/catalog/catalogEntries.ts:48](../src/shell/catalog/catalogEntries.ts#L48) |
| `isDirection` | 純粋 |  | `value is Direction` | ファイル内 | [src/game/format/validateReplay.ts:12](../src/game/format/validateReplay.ts#L12) |
| `isDoorway` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/deathDrops.ts:17](../src/game/enemies/deathDrops.ts#L17) |
| `isDoorway` | 純粋 |  | `boolean` | ファイル内 | [src/shell/dash.ts:33](../src/shell/dash.ts#L33) |
| `isDungeonEvent` | 純粋 |  | `event is DungeonEvent` | 公開 | [src/shell/i18n/eventGroups.ts:34](../src/shell/i18n/eventGroups.ts#L34) |
| `isEnemyInSight` | 純粋 |  | `boolean` | ファイル内 | [src/shell/restInterruption.ts:33](../src/shell/restInterruption.ts#L33) |
| `isEnemyKind` | 純粋 |  | `value is EnemyKind` | 公開 | [src/game/format/primitives.ts:43](../src/game/format/primitives.ts#L43) |
| `isEnemyName` | 純粋 |  | `value is EnemyName` | 公開 | [src/game/format/primitives.ts:46](../src/game/format/primitives.ts#L46) |
| `isEquipmentItemKind` | 純粋 |  | `kind is EquipmentItemKind` | 公開 | [src/game/events.ts:186](../src/game/events.ts#L186) |
| `isEquippableItem` | 純粋 |  | `item is EquippableItem` | ファイル内 | [src/game/items/equipment/equipment.ts:14](../src/game/items/equipment/equipment.ts#L14) |
| `isFightTooRisky` | 純粋 |  | `boolean` | 公開 | [src/bot/combat/fightOdds.ts:185](../src/bot/combat/fightOdds.ts#L185) |
| `isFiniteNumber` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:28](../src/game/format/primitives.ts#L28) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/directions.ts:29](../src/game/directions.ts#L29) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/abilities/dragonFlameFlight.ts:24](../src/game/enemies/abilities/dragonFlameFlight.ts#L24) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/turn/enemyMovement.ts:17](../src/game/enemies/turn/enemyMovement.ts#L17) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/wakeMonster.ts:142](../src/game/enemies/wakeMonster.ts#L142) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/floor/passages.ts:23](../src/game/floor/passages.ts#L23) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/items/wands/boltWands.ts:19](../src/game/items/wands/boltWands.ts#L19) |
| `isFloor` | 純粋 |  | `boolean` | ファイル内 | [src/game/nextTurnState.ts:48](../src/game/nextTurnState.ts#L48) |
| `isFloorTile` | 純粋 |  | `boolean` | ファイル内 | [src/bot/pathfinding.ts:16](../src/bot/pathfinding.ts#L16) |
| `isFoodKind` | 純粋 |  | `kind is FoodKind` | 公開 | [src/game/events.ts:150](../src/game/events.ts#L150) |
| `isForgotten` | 純粋 |  | `boolean` | 内側(deriveExploredState) | [src/game/vision.ts:65](../src/game/vision.ts#L65) |
| `isFreezing` | 純粋 |  | `boolean` | ファイル内 | [src/bot/combat/fightOdds.ts:37](../src/bot/combat/fightOdds.ts#L37) |
| `isFrontier` | 純粋 |  | `boolean` | 公開 | [src/bot/searchSpots.ts:45](../src/bot/searchSpots.ts#L45) |
| `isFullWidthInput` | 純粋 |  | `boolean` | 公開 | [src/game/keymap.ts:151](../src/game/keymap.ts#L151) |
| `isGameEvent` | 純粋 |  | `value is GameEvent` | 公開 | [src/game/format/eventPayloads.ts:135](../src/game/format/eventPayloads.ts#L135) |
| `isGoalStillValid` | 純粋 |  | `boolean` | 公開 | [src/bot/goals.ts:94](../src/bot/goals.ts#L94) |
| `isGreedy` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/wakeMonster.ts:44](../src/game/enemies/wakeMonster.ts#L44) |
| `isHeldByFlytrap` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/abilities/flytrapHold.ts:61](../src/game/enemies/abilities/flytrapHold.ts#L61) |
| `isIdentifyScrollKind` | 純粋 |  | `kind is IdentifyScrollKind` | 公開 | [src/game/items/scrolls/identifyScrolls.ts:25](../src/game/items/scrolls/identifyScrolls.ts#L25) |
| `isIndexRecord` | 純粋 |  | `boolean` | ファイル内 | [src/game/format/appearanceCheck.ts:48](../src/game/format/appearanceCheck.ts#L48) |
| `isInPlayerMaze` | 純粋 |  | `boolean` | ファイル内 | [src/game/vision.ts:108](../src/game/vision.ts#L108) |
| `isInRoom` | 純粋 |  | `boolean` | 内側(deriveUseLightWandState) | [src/game/items/wands/lightWand.ts:35](../src/game/items/wands/lightWand.ts#L35) |
| `isInsideRoom` | 純粋 |  | `boolean` | 公開 | [src/game/floor/spawnPool.ts:41](../src/game/floor/spawnPool.ts#L41) |
| `isInsideRoom` | 純粋 |  | `boolean` | ファイル内 | [src/game/floor/terrain/hiddenTiles.ts:7](../src/game/floor/terrain/hiddenTiles.ts#L7) |
| `isInteger` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:19](../src/game/format/primitives.ts#L19) |
| `isInThisRoom` | 純粋 |  | `boolean` | 内側(drawRoomContents) | [src/game/floor/rooms.ts:64](../src/game/floor/rooms.ts#L64) |
| `isInTreasureRoom` | 純粋 |  | `boolean` | 内側(drawTreasureRoom) | [src/game/floor/treasureRoom.ts:64](../src/game/floor/treasureRoom.ts#L64) |
| `isItemEventPayload` | 純粋 |  | `boolean` | 公開 | [src/game/format/itemEventPayloads.ts:27](../src/game/format/itemEventPayloads.ts#L27) |
| `isItemKind` | 純粋 |  | `value is ItemKind` | 公開 | [src/game/format/primitives.ts:49](../src/game/format/primitives.ts#L49) |
| `isKindRevealedByUse` | 純粋 |  | `boolean` | 公開 | [src/game/items/identification.ts:106](../src/game/items/identification.ts#L106) |
| `isKnownCursed` | 純粋 |  | `boolean` | 公開 | [src/bot/perception/itemKnowledge.ts:48](../src/bot/perception/itemKnowledge.ts#L48) |
| `isKnownFloor` | 純粋 |  | `boolean` | ファイル内 | [src/bot/searchSpots.ts:38](../src/bot/searchSpots.ts#L38) |
| `isLootGoal` | 純粋 |  | `boolean` | ファイル内 | [src/bot/goals.ts:21](../src/bot/goals.ts#L21) |
| `isMagicFloorItem` | 純粋 |  | `boolean` | ファイル内 | [src/game/items/potions/magicDetection.ts:8](../src/game/items/potions/magicDetection.ts#L8) |
| `isMagicItem` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/abilities/enemyFlee.ts:33](../src/game/enemies/abilities/enemyFlee.ts#L33) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/en/gameEndText.ts:19](../src/shell/i18n/en/gameEndText.ts#L19) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/en/gameNames.ts:166](../src/shell/i18n/en/gameNames.ts#L166) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/ja/gameEndText.ts:19](../src/shell/i18n/ja/gameEndText.ts#L19) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/ja/gameNames.ts:158](../src/shell/i18n/ja/gameNames.ts#L158) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/zh-hans/gameEndText.ts:19](../src/shell/i18n/zh-hans/gameEndText.ts#L19) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/zh-hans/gameNames.ts:155](../src/shell/i18n/zh-hans/gameNames.ts#L155) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/zh-hant/gameEndText.ts:19](../src/shell/i18n/zh-hant/gameEndText.ts#L19) |
| `isNonEnemyDeathCause` | 純粋 |  | `by is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/i18n/zh-hant/gameNames.ts:155](../src/shell/i18n/zh-hant/gameNames.ts#L155) |
| `isNonEnemyDeathCause` | 純粋 |  | `cause is Exclude<DeathCause, EnemyKind>` | ファイル内 | [src/shell/ranking/rankingGlyphs.ts:24](../src/shell/ranking/rankingGlyphs.ts#L24) |
| `isNonNegativeInteger` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:25](../src/game/format/primitives.ts#L25) |
| `isOf` | 純粋 |  | `boolean` | ファイル内 | [src/shell/catalog/catalogText.ts:37](../src/shell/catalog/catalogText.ts#L37) |
| `isOf` | 純粋 |  | `kind is Kind` | ファイル内 | [src/shell/i18n/en/appearanceNames.ts:69](../src/shell/i18n/en/appearanceNames.ts#L69) |
| `isOf` | 純粋 |  | `kind is Kind` | ファイル内 | [src/shell/i18n/ja/appearanceNames.ts:67](../src/shell/i18n/ja/appearanceNames.ts#L67) |
| `isOf` | 純粋 |  | `kind is Kind` | ファイル内 | [src/shell/i18n/zh-hans/appearanceNames.ts:68](../src/shell/i18n/zh-hans/appearanceNames.ts#L68) |
| `isOf` | 純粋 |  | `kind is Kind` | ファイル内 | [src/shell/i18n/zh-hant/appearanceNames.ts:68](../src/shell/i18n/zh-hant/appearanceNames.ts#L68) |
| `isOneOf` | 純粋 |  | `value is Member` | 公開 | [src/game/format/primitives.ts:38](../src/game/format/primitives.ts#L38) |
| `isOnFloor` | 純粋 |  | `boolean` | 内側(findMisplacedField) | [src/game/format/crossFieldChecks.ts:12](../src/game/format/crossFieldChecks.ts#L12) |
| `isOnStairs` | 純粋 |  | `boolean` | ファイル内 | [src/shell/stairsChoice.ts:32](../src/shell/stairsChoice.ts#L32) |
| `isOpen` | 純粋 |  | `boolean` | 内側(decideBlindStep) | [src/bot/combat/combatPolicy.ts:93](../src/bot/combat/combatPolicy.ts#L93) |
| `isOpen` | 純粋 |  | `boolean` | ファイル内 | [src/shell/dash.ts:29](../src/shell/dash.ts#L29) |
| `isOutside` | 純粋 |  | `boolean` | 内側(findRoomExits) | [src/game/floor/passages.ts:35](../src/game/floor/passages.ts#L35) |
| `isPassable` | 純粋 |  | `boolean` | 内側(findNearestReachableTarget) | [src/bot/pathfinding.ts:39](../src/bot/pathfinding.ts#L39) |
| `isPassage` | 純粋 |  | `boolean` | 内側(rollPassageEnd) | [src/game/floor/terrain/levelPassages.ts:42](../src/game/floor/terrain/levelPassages.ts#L42) |
| `isPassage` | 純粋 |  | `boolean` | ファイル内 | [src/shell/dash.ts:47](../src/shell/dash.ts#L47) |
| `isPlainRingFloorItem` | 純粋 |  | `item is FloorItemOf<PlainRingKind>` | ファイル内 | [src/game/items/itemShape.ts:102](../src/game/items/itemShape.ts#L102) |
| `isPlainRingHeldItem` | 純粋 |  | `item is HeldItemOf<PlainRingKind>` | ファイル内 | [src/game/items/itemShape.ts:82](../src/game/items/itemShape.ts#L82) |
| `isPlainRingKind` | 純粋 |  | `kind is PlainRingKind` | 公開 | [src/game/items/itemShape.ts:27](../src/game/items/itemShape.ts#L27) |
| `isPlaybackFinished` | 純粋 |  | `boolean` | 公開 | [src/shell/screens/replay/replayPlayback.ts:37](../src/shell/screens/replay/replayPlayback.ts#L37) |
| `isPositiveInteger` | 純粋 |  | `value is number` | 公開 | [src/game/format/primitives.ts:22](../src/game/format/primitives.ts#L22) |
| `isPotionOrScrollKind` | 純粋 |  | `kind is PotionKind \| ScrollKind` | ファイル内 | [src/game/items/identification.ts:95](../src/game/items/identification.ts#L95) |
| `isRecord` | 純粋 |  | `value is Record<string, unknown>` | 公開 | [src/game/format/primitives.ts:15](../src/game/format/primitives.ts#L15) |
| `isRecordedAction` | 純粋 |  | `boolean` | ファイル内 | [src/shell/session.ts:48](../src/shell/session.ts#L48) |
| `isRestAction` | 純粋 |  | `boolean` | ファイル内 | [src/shell/restInterruption.ts:26](../src/shell/restInterruption.ts#L26) |
| `isRestInterrupted` | 純粋 |  | `boolean` | 公開 | [src/shell/restInterruption.ts:40](../src/shell/restInterruption.ts#L40) |
| `isRingItem` | 純粋 |  | `item is RingItem` | ファイル内 | [src/bot/items/equipmentPolicy.ts:18](../src/bot/items/equipmentPolicy.ts#L18) |
| `isRingKind` | 純粋 |  | `kind is RingKind` | 公開 | [src/game/events.ts:154](../src/game/events.ts#L154) |
| `isRunEnd` | 純粋 |  | `boolean` | ファイル内 | [src/shell/useGameSession.ts:54](../src/shell/useGameSession.ts#L54) |
| `isSameArea` | 純粋 |  | `boolean` | 公開 | [src/game/floor/passages.ts:131](../src/game/floor/passages.ts#L131) |
| `isScareTile` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/turn/enemyMovement.ts:24](../src/game/enemies/turn/enemyMovement.ts#L24) |
| `isSized` | 純粋 |  | `boolean` | 内側(findMisplacedField) | [src/game/format/crossFieldChecks.ts:9](../src/game/format/crossFieldChecks.ts#L9) |
| `isStackableWeaponKind` | 純粋 |  | `boolean` | 公開 | [src/game/items/equipment/equipmentKinds.ts:95](../src/game/items/equipment/equipmentKinds.ts#L95) |
| `isStairsArrival` | 純粋 |  | `boolean` | 公開 | [src/shell/stairsChoice.ts:49](../src/shell/stairsChoice.ts#L49) |
| `isStoppedByLook` | 純粋 |  | `boolean` | ファイル内 | [src/shell/dash.ts:82](../src/shell/dash.ts#L82) |
| `isStrengthSustained` | 純粋 |  | `boolean` | 公開 | [src/game/combat/strength.ts:75](../src/game/combat/strength.ts#L75) |
| `isTerminalLargeEnough` | 純粋 |  | `boolean` | 公開 | [src/shell/screens/terminalFit.tsx:23](../src/shell/screens/terminalFit.tsx#L23) |
| `isText` | 純粋 |  | `value is string` | 公開 | [src/game/format/primitives.ts:34](../src/game/format/primitives.ts#L34) |
| `isTrapKind` | 純粋 |  | `value is TrapKind` | 公開 | [src/game/format/primitives.ts:56](../src/game/format/primitives.ts#L56) |
| `isTurnOver` | 純粋 |  | `boolean` | ファイル内 | [src/game/enemies/turn/enemySpeed.ts:11](../src/game/enemies/turn/enemySpeed.ts#L11) |
| `isUnseen` | 純粋 |  | `boolean` | ファイル内 | [src/bot/searchSpots.ts:41](../src/bot/searchSpots.ts#L41) |
| `isValuedRingFloorItem` | 純粋 |  | `item is FloorItemOf<ValuedRingKind>` | ファイル内 | [src/game/items/itemShape.ts:99](../src/game/items/itemShape.ts#L99) |
| `isValuedRingHeldItem` | 純粋 |  | `item is HeldItemOf<ValuedRingKind>` | ファイル内 | [src/game/items/itemShape.ts:79](../src/game/items/itemShape.ts#L79) |
| `isValuedRingKind` | 純粋 |  | `kind is ValuedRingKind` | 公開 | [src/game/events.ts:170](../src/game/events.ts#L170) |
| `isWandFloorItem` | 純粋 |  | `item is FloorItemOf<WandKind>` | ファイル内 | [src/game/items/itemShape.ts:97](../src/game/items/itemShape.ts#L97) |
| `isWandHeldItem` | 純粋 |  | `item is HeldItemOf<WandKind>` | ファイル内 | [src/game/items/itemShape.ts:77](../src/game/items/itemShape.ts#L77) |
| `isWandKind` | 純粋 |  | `kind is WandKind` | 公開 | [src/game/events.ts:213](../src/game/events.ts#L213) |
| `isWeaponItem` | 純粋 |  | `item is WeaponItem` | ファイル内 | [src/bot/items/equipmentPolicy.ts:14](../src/bot/items/equipmentPolicy.ts#L14) |
| `isWithinReach` | 純粋 |  | `boolean` | 公開 | [src/game/directions.ts:51](../src/game/directions.ts#L51) |
| `isWorn` | 純粋 |  | `-` | ファイル内 | [src/bot/items/itemUsePolicy.ts:36](../src/bot/items/itemUsePolicy.ts#L36) |
| `isWornRing` | 純粋 |  | `item is RingItem` | ファイル内 | [src/game/items/rings/rings.ts:15](../src/game/items/rings/rings.ts#L15) |
| `isXerocUnmasked` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:39](../src/game/enemies/abilities/xerocDisguise.ts#L39) |

### `to` (67)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `toAction` | 純粋 |  | `Action \| undefined` | 公開 | [src/game/keymap.ts:95](../src/game/keymap.ts#L95) |
| `toArrivalKey` | 純粋 |  | `string \| undefined` | ファイル内 | [src/shell/screens/playing/floorArrivalView.tsx:96](../src/shell/screens/playing/floorArrivalView.tsx#L96) |
| `toCatalogCoverStep` | 純粋 |  | `ScreenStep` | ファイル内 | [src/shell/screens/textPages/textPageSteps.ts:61](../src/shell/screens/textPages/textPageSteps.ts#L61) |
| `toCell` | 純粋 |  | `Cell` | ファイル内 | [src/game/emoji/frame.ts:33](../src/game/emoji/frame.ts#L33) |
| `toColorProps` | 純粋 |  | `{ color?: string; backgroundColor?: string }` | ファイル内 | [src/renderer/MapRow.tsx:13](../src/renderer/MapRow.tsx#L13) |
| `toColumnLeft` | 純粋 |  | `number` | 内側(SalesPage) | [src/shell/screens/gameEnd/salesPage.tsx:91](../src/shell/screens/gameEnd/salesPage.tsx#L91) |
| `toCommand` | 純粋 |  | `Command \| undefined` | 公開 | [src/game/keymap.ts:132](../src/game/keymap.ts#L132) |
| `toDeathGlyph` | 純粋 |  | `string` | ファイル内 | [src/shell/ranking/rankingGlyphs.ts:29](../src/shell/ranking/rankingGlyphs.ts#L29) |
| `toDirectedAction` | 純粋 |  | `Action` | 公開 | [src/game/inventoryKeymap.ts:94](../src/game/inventoryKeymap.ts#L94) |
| `toDirection` | 純粋 |  | `Direction \| undefined` | ファイル内 | [src/bot/combat/escapePolicy.ts:61](../src/bot/combat/escapePolicy.ts#L61) |
| `toDirection` | 純粋 |  | `Direction \| undefined` | 公開 | [src/game/keymap.ts:43](../src/game/keymap.ts#L43) |
| `toDirectionStep` | 純粋 |  | `InventoryStep` | ファイル内 | [src/shell/inventory/inventorySteps.ts:154](../src/shell/inventory/inventorySteps.ts#L154) |
| `toEnemyCell` | 純粋 |  | `Cell` | 公開 | [src/game/emoji/enemyCells.ts:55](../src/game/emoji/enemyCells.ts#L55) |
| `toEnemyName` | 純粋 |  | `EnemyName` | 公開 | [src/game/vision.ts:136](../src/game/vision.ts#L136) |
| `toEntry` | 純粋 |  | `CatalogEntry` | ファイル内 | [src/shell/catalog/catalogEntries.ts:43](../src/shell/catalog/catalogEntries.ts#L43) |
| `toEntryBlock` | 純粋 |  | `readonly PageLine[]` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:55](../src/shell/screens/textPages/catalogPages.ts#L55) |
| `toFloorArrivalFrame` | 純粋 |  | `FloorArrivalFrame \| undefined` | 公開 | [src/shell/screens/playing/floorArrival.ts:41](../src/shell/screens/playing/floorArrival.ts#L41) |
| `toFloorItem` | 純粋 |  | `Item` | ファイル内 | [src/game/items/inventory/drop.ts:13](../src/game/items/inventory/drop.ts#L13) |
| `toFormat105Events` | 純粋 |  | `readonly unknown[]` | ファイル内 | [src/game/format/saveMigrations.ts:24](../src/game/format/saveMigrations.ts#L24) |
| `toGameEndStep` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/gameEnd/gameEndSteps.ts:23](../src/shell/screens/gameEnd/gameEndSteps.ts#L23) |
| `toHeldItem` | 純粋 |  | `HeldItem` | 公開 | [src/game/items/inventory/heldItemFactory.ts:137](../src/game/items/inventory/heldItemFactory.ts#L137) |
| `toHold` | 純粋 |  | `SessionHold \| undefined` | ファイル内 | [src/shell/useGameSession.ts:47](../src/shell/useGameSession.ts#L47) |
| `toHpColor` | 純粋 |  | `string` | 公開 | [src/shell/screens/playing/hpGauge.tsx:25](../src/shell/screens/playing/hpGauge.tsx#L25) |
| `toInventoryLetter` | 純粋 |  | `string` | 公開 | [src/game/inventoryKeymap.ts:19](../src/game/inventoryKeymap.ts#L19) |
| `toInventoryStep` | 純粋 |  | `InventoryStep` | 公開 | [src/shell/inventory/inventorySteps.ts:168](../src/shell/inventory/inventorySteps.ts#L168) |
| `toItemCategory` | 純粋 |  | `ItemCategory` | 公開 | [src/shell/catalog/catalogText.ts:41](../src/shell/catalog/catalogText.ts#L41) |
| `toItemDrawShare` | 純粋 |  | `SpawnInfo` | 公開 | [src/shell/catalog/catalogData.ts:15](../src/shell/catalog/catalogData.ts#L15) |
| `toItemEventPayload` | 純粋 |  | `{ readonly kind: ItemKind; readonly variant?: EquipmentVariant }` | 公開 | [src/game/items/equipment/equipmentKinds.ts:125](../src/game/items/equipment/equipmentKinds.ts#L125) |
| `toItemShape` | 純粋 |  | `FloorItemView["shape"]` | 公開 | [src/game/items/itemShape.ts:31](../src/game/items/itemShape.ts#L31) |
| `toItemVerbAction` | 純粋 |  | `Action` | 公開 | [src/game/inventoryKeymap.ts:81](../src/game/inventoryKeymap.ts#L81) |
| `toLanguage` | 純粋 |  | `Language \| undefined` | 公開 | [src/shell/i18n/language.ts:18](../src/shell/i18n/language.ts#L18) |
| `toLanguageStep` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/title/languageSteps.ts:13](../src/shell/screens/title/languageSteps.ts#L13) |
| `toLetterShape` | 純粋 |  | `LetterShape` | ファイル内 | [src/shell/screens/title/titleLogo.ts:51](../src/shell/screens/title/titleLogo.ts#L51) |
| `toListStep` | 純粋 |  | `InventoryStep` | ファイル内 | [src/shell/inventory/inventorySteps.ts:71](../src/shell/inventory/inventorySteps.ts#L71) |
| `toLogLineStyle` | 純粋 |  | `{ readonly color?: string; readonly bold?: boolean }` | 公開 | [src/shell/screens/playing/logLines.tsx:26](../src/shell/screens/playing/logLines.tsx#L26) |
| `toNamingPhase` | 純粋 |  | `NamingPhase` | 公開 | [src/shell/inventory/inventoryNaming.ts:19](../src/shell/inventory/inventoryNaming.ts#L19) |
| `toNamingStep` | 純粋 |  | `InventoryStep` | 公開 | [src/shell/inventory/inventoryNaming.ts:29](../src/shell/inventory/inventoryNaming.ts#L29) |
| `toNextHpTrail` | 純粋 |  | `HpTrail` | 公開 | [src/shell/screens/playing/hpTrail.ts:25](../src/shell/screens/playing/hpTrail.ts#L25) |
| `toOptionAction` | 純粋 |  | `Action \| undefined` | ファイル内 | [src/shell/stairsChoice.ts:77](../src/shell/stairsChoice.ts#L77) |
| `toOutcome` | 純粋 |  | `RunOutcome \| undefined` | ファイル内 | [src/shell/ranking/ranking.ts:37](../src/shell/ranking/ranking.ts#L37) |
| `toPageStep` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/textPages/textPageSteps.ts:26](../src/shell/screens/textPages/textPageSteps.ts#L26) |
| `toParagraphs` | 純粋 |  | `readonly (readonly string[])[]` | ファイル内 | [src/shell/screens/textPages/licensePages.ts:17](../src/shell/screens/textPages/licensePages.ts#L17) |
| `toPlayerCell` | 純粋 |  | `Cell` | ファイル内 | [src/game/emoji/frame.ts:78](../src/game/emoji/frame.ts#L78) |
| `toPulseColor` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/title/titleScreen.tsx:65](../src/shell/screens/title/titleScreen.tsx#L65) |
| `toReplayNotice` | 純粋 |  | `GameNotice` | ファイル内 | [src/shell/screens/replay/replayView.tsx:20](../src/shell/screens/replay/replayView.tsx#L20) |
| `toReturnStep` | 純粋 |  | `ScreenStep` | ファイル内 | [src/shell/screens/textPages/textPageSteps.ts:52](../src/shell/screens/textPages/textPageSteps.ts#L52) |
| `toReveal` | 純粋 |  | `Reveal` | 公開 | [src/shell/screens/gameEnd/reveal.ts:32](../src/shell/screens/gameEnd/reveal.ts#L32) |
| `toRevealPlay` | 純粋 |  | `RevealPlay \| undefined` | 公開 | [src/shell/screens/gameEnd/gameEndSteps.ts:47](../src/shell/screens/gameEnd/gameEndSteps.ts#L47) |
| `toRng` | 純粋 |  | `Rng` | 公開 | [src/rng.ts:72](../src/rng.ts#L72) |
| `toRngState` | 純粋 |  | `RngState` | 公開 | [src/rng.ts:36](../src/rng.ts#L36) |
| `toRow` | 純粋 |  | `GlossaryRow` | ファイル内 | [src/shell/i18n/glossary.ts:57](../src/shell/i18n/glossary.ts#L57) |
| `toRunEndGlyph` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingGlyphs.ts:43](../src/shell/ranking/rankingGlyphs.ts#L43) |
| `toScreenStep` | 純粋 |  | `ScreenStep \| undefined` | 公開 | [src/shell/screens/screen.ts:30](../src/shell/screens/screen.ts#L30) |
| `toSetupStep` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/title/setupSteps.ts:77](../src/shell/screens/title/setupSteps.ts#L77) |
| `toShadowCell` | 純粋 |  | `Cell` | ファイル内 | [src/shell/screens/playing/floorArrivalMap.ts:35](../src/shell/screens/playing/floorArrivalMap.ts#L35) |
| `toStairsChoice` | 純粋 |  | `StairsChoice` | 公開 | [src/shell/stairsChoice.ts:58](../src/shell/stairsChoice.ts#L58) |
| `toStairsChoiceStep` | 純粋 |  | `StairsChoiceStep` | 公開 | [src/shell/stairsChoice.ts:93](../src/shell/stairsChoice.ts#L93) |
| `toState` | 純粋 |  | `-` | メソッド | [src/rng.ts:82](../src/rng.ts#L82) |
| `toTargetedUseAction` | 純粋 |  | `Action` | 公開 | [src/game/inventoryKeymap.ts:103](../src/game/inventoryKeymap.ts#L103) |
| `toTargetsStep` | 純粋 |  | `InventoryStep` | ファイル内 | [src/shell/inventory/inventorySteps.ts:128](../src/shell/inventory/inventorySteps.ts#L128) |
| `toTextPageStep` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/textPages/textPageSteps.ts:86](../src/shell/screens/textPages/textPageSteps.ts#L86) |
| `toThrowablesStep` | 純粋 |  | `InventoryStep` | 公開 | [src/shell/inventory/throwShortcutSteps.ts:30](../src/shell/inventory/throwShortcutSteps.ts#L30) |
| `toThrowShortcutPhase` | 純粋 |  | `InventoryPhase` | 公開 | [src/shell/inventory/throwShortcutSteps.ts:22](../src/shell/inventory/throwShortcutSteps.ts#L22) |
| `toTitleStep` | 純粋 |  | `ScreenStep` | 公開 | [src/shell/screens/title/titleSteps.ts:42](../src/shell/screens/title/titleSteps.ts#L42) |
| `toUseItemDecision` | 純粋 |  | `EscapeDecision` | ファイル内 | [src/bot/combat/escapePolicy.ts:129](../src/bot/combat/escapePolicy.ts#L129) |
| `toVerbsStep` | 純粋 |  | `InventoryStep` | ファイル内 | [src/shell/inventory/inventorySteps.ts:99](../src/shell/inventory/inventorySteps.ts#L99) |
| `toVerbStep` | 純粋 |  | `InventoryStep` | ファイル内 | [src/shell/inventory/inventorySteps.ts:39](../src/shell/inventory/inventorySteps.ts#L39) |

### `calculate` (49)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `calculateArmorClass` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:91](../src/game/items/equipment/equipmentStats.ts#L91) |
| `calculateArmorScore` | 純粋 |  | `number` | ファイル内 | [src/bot/items/equipmentPolicy.ts:56](../src/bot/items/equipmentPolicy.ts#L56) |
| `calculateArrowTrapHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:65](../src/game/combat/hitChance.ts#L65) |
| `calculateAverageRoll` | 純粋 |  | `number` | ファイル内 | [src/bot/combat/fightOdds.ts:40](../src/bot/combat/fightOdds.ts#L40) |
| `calculateCategoryTotalWeight` | 純粋 |  | `number` | 公開 | [src/game/floor/spawnTable.ts:149](../src/game/floor/spawnTable.ts#L149) |
| `calculateCellSize` | 純粋 |  | `CellSize` | ファイル内 | [src/game/floor/terrain/levelRooms.ts:49](../src/game/floor/terrain/levelRooms.ts#L49) |
| `calculateCharacterWidth` | 純粋 |  | `number` | 公開 | [src/shell/screens/textPages/pagination.ts:36](../src/shell/screens/textPages/pagination.ts#L36) |
| `calculateDartTrapHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:76](../src/game/combat/hitChance.ts#L76) |
| `calculateDistance` | 純粋 |  | `number` | ファイル内 | [src/bot/combat/rangedPolicy.ts:34](../src/bot/combat/rangedPolicy.ts#L34) |
| `calculateDistanceSquared` | 純粋 |  | `number` | ファイル内 | [src/game/enemies/turn/enemyMovement.ts:30](../src/game/enemies/turn/enemyMovement.ts#L30) |
| `calculateEnemyDamagePerTurn` | 純粋 |  | `number` | 公開 | [src/bot/combat/fightOdds.ts:52](../src/bot/combat/fightOdds.ts#L52) |
| `calculateEnemyExperienceReward` | 純粋 |  | `number` | 公開 | [src/game/enemies/enemyStats.ts:134](../src/game/enemies/enemyStats.ts#L134) |
| `calculateEnemyFloorRange` | 純粋 |  | `{ readonly firstFloor: number; readonly lastFloor: number \| undefined }` | 公開 | [src/game/floor/enemies.ts:70](../src/game/floor/enemies.ts#L70) |
| `calculateEnemyHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:93](../src/game/combat/hitChance.ts#L93) |
| `calculateEnemyLevelBonus` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:196](../src/game/balance.ts#L196) |
| `calculateEnemyMaxDamagePerTurn` | 純粋 |  | `number` | 公開 | [src/bot/combat/fightOdds.ts:155](../src/bot/combat/fightOdds.ts#L155) |
| `calculateEstimatedHp` | 純粋 |  | `number` | ファイル内 | [src/bot/perception/enemySightings.ts:38](../src/bot/perception/enemySightings.ts#L38) |
| `calculateExpectedFightDamage` | 純粋 |  | `number` | 公開 | [src/bot/combat/fightOdds.ts:128](../src/bot/combat/fightOdds.ts#L128) |
| `calculateFlatWorth` | 純粋 |  | `number` | ファイル内 | [src/game/items/itemWorth.ts:108](../src/game/items/itemWorth.ts#L108) |
| `calculateGoldAmountMax` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:259](../src/game/balance.ts#L259) |
| `calculateHitChancePercent` | 純粋 |  | `number` | ファイル内 | [src/game/combat/hitChance.ts:26](../src/game/combat/hitChance.ts#L26) |
| `calculateHpGaugeFill` | 純粋 |  | `number` | 公開 | [src/shell/screens/playing/hpGauge.tsx:17](../src/shell/screens/playing/hpGauge.tsx#L17) |
| `calculateHpTrailCells` | 純粋 |  | `number` | 公開 | [src/shell/screens/playing/hpTrail.ts:35](../src/shell/screens/playing/hpTrail.ts#L35) |
| `calculateInitialRevealed` | 純粋 |  | `number` | 公開 | [src/shell/screens/playing/logLines.tsx:91](../src/shell/screens/playing/logLines.tsx#L91) |
| `calculateItemDrawSharePercent` | 純粋 |  | `number` | 公開 | [src/game/floor/spawnTable.ts:117](../src/game/floor/spawnTable.ts#L117) |
| `calculateItemWorth` | 純粋 |  | `number` | 公開 | [src/game/items/itemWorth.ts:135](../src/game/items/itemWorth.ts#L135) |
| `calculateLabelColumnWidth` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/textPages/manualPages.ts:18](../src/shell/screens/textPages/manualPages.ts#L18) |
| `calculateMagicSaveChancePercent` | 純粋 |  | `number` | 公開 | [src/game/balance.ts:72](../src/game/balance.ts#L72) |
| `calculatePlaybackInterval` | 純粋 |  | `number` | 公開 | [src/shell/screens/replay/replayPlayback.ts:55](../src/shell/screens/replay/replayPlayback.ts#L55) |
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
| `calculateRowCursor` | 純粋 |  | `number` | 公開 | [src/shell/inventory/rowCursor.ts:12](../src/shell/inventory/rowCursor.ts#L12) |
| `calculateSaveChancePercent` | 純粋 |  | `number` | ファイル内 | [src/game/balance.ts:65](../src/game/balance.ts#L65) |
| `calculateScore` | 純粋 |  | `number` | 公開 | [src/game/score.ts:38](../src/game/score.ts#L38) |
| `calculateStrengthDamageBonus` | 純粋 |  | `number` | 公開 | [src/game/combat/strength.ts:31](../src/game/combat/strength.ts#L31) |
| `calculateStrengthHitBonus` | 純粋 |  | `number` | 公開 | [src/game/combat/strength.ts:27](../src/game/combat/strength.ts#L27) |
| `calculateTextWidth` | 純粋 |  | `number` | 公開 | [src/shell/screens/textPages/pagination.ts:39](../src/shell/screens/textPages/pagination.ts#L39) |
| `calculateThrowHitChancePercent` | 純粋 |  | `number` | 公開 | [src/game/combat/hitChance.ts:53](../src/game/combat/hitChance.ts#L53) |
| `calculateTurnsToDefeat` | 純粋 |  | `number` | 公開 | [src/bot/combat/fightOdds.ts:91](../src/bot/combat/fightOdds.ts#L91) |
| `calculateWeaponScore` | 純粋 |  | `number` | ファイル内 | [src/bot/items/equipmentPolicy.ts:46](../src/bot/items/equipmentPolicy.ts#L46) |

### `find` (49)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `find` | 純粋 |  | `Position \| undefined` | 内側(chooseGoal) | [src/bot/goals.ts:63](../src/bot/goals.ts#L63) |
| `findAdjacentEnemyDirection` | 純粋 |  | `Direction \| undefined` | 公開 | [src/bot/combat/combatPolicy.ts:39](../src/bot/combat/combatPolicy.ts#L39) |
| `findArea` | 純粋 |  | `Area \| undefined` | 公開 | [src/game/floor/passages.ts:117](../src/game/floor/passages.ts#L117) |
| `findAreaExits` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/passages.ts:148](../src/game/floor/passages.ts#L148) |
| `findArmorWearOutcome` | 純粋 |  | `ArmorWearOutcome \| undefined` | 公開 | [src/game/items/equipment/equipment.ts:108](../src/game/items/equipment/equipment.ts#L108) |
| `findAwakeEnemiesWithinReach` | 純粋 |  | `readonly SeenEnemy[]` | 公開 | [src/bot/combat/fightOdds.ts:115](../src/bot/combat/fightOdds.ts#L115) |
| `findCatalogSectionStarts` | 純粋 |  | `readonly number[]` | 公開 | [src/shell/screens/textPages/catalogPages.ts:105](../src/shell/screens/textPages/catalogPages.ts#L105) |
| `findCell` | 純粋 |  | `string \| undefined` | 内側(toEntry) | [src/shell/catalog/catalogEntries.ts:50](../src/shell/catalog/catalogEntries.ts#L50) |
| `findChaseTarget` | 純粋 |  | `Position` | ファイル内 | [src/game/enemies/turn/enemyMovement.ts:40](../src/game/enemies/turn/enemyMovement.ts#L40) |
| `findClearThrowDirection` | 純粋 |  | `Direction \| undefined` | ファイル内 | [src/bot/combat/rangedPolicy.ts:43](../src/bot/combat/rangedPolicy.ts#L43) |
| `findDeathCause` | 純粋 |  | `DeathCause \| undefined` | ファイル内 | [src/shell/ranking/ranking.ts:29](../src/shell/ranking/ranking.ts#L29) |
| `findDirection` | 純粋 |  | `Direction \| undefined` | ファイル内 | [src/bot/policy.ts:29](../src/bot/policy.ts#L29) |
| `findDoorCorridor` | 純粋 |  | `number \| undefined` | 公開 | [src/game/floor/passages.ts:162](../src/game/floor/passages.ts#L162) |
| `findDrainees` | 純粋 |  | `readonly Enemy[]` | ファイル内 | [src/game/items/wands/drainWand.ts:19](../src/game/items/wands/drainWand.ts#L19) |
| `findEnemyAt` | 純粋 |  | `Enemy \| undefined` | ファイル内 | [src/game/nextTurnState.ts:40](../src/game/nextTurnState.ts#L40) |
| `findEquippedArmor` | 純粋 |  | `ArmorItem \| undefined` | ファイル内 | [src/game/items/equipment/equipmentScrolls.ts:23](../src/game/items/equipment/equipmentScrolls.ts#L23) |
| `findEquippedArmor` | 純粋 |  | `ArmorItem \| undefined` | 公開 | [src/game/items/equipment/equipmentStats.ts:15](../src/game/items/equipment/equipmentStats.ts#L15) |
| `findEquippedWeapon` | 純粋 |  | `WeaponItem \| undefined` | ファイル内 | [src/game/items/equipment/equipmentScrolls.ts:18](../src/game/items/equipment/equipmentScrolls.ts#L18) |
| `findEquippedWeapon` | 純粋 |  | `WeaponItem \| undefined` | 公開 | [src/game/items/equipment/equipmentStats.ts:22](../src/game/items/equipment/equipmentStats.ts#L22) |
| `findFleeAction` | 純粋 |  | `Action \| undefined` | ファイル内 | [src/bot/combat/escapePolicy.ts:87](../src/bot/combat/escapePolicy.ts#L87) |
| `findHeldKnownItem` | 純粋 |  | `HeldItem \| undefined` | 公開 | [src/bot/perception/itemKnowledge.ts:28](../src/bot/perception/itemKnowledge.ts#L28) |
| `findHeldWeapon` | 純粋 |  | `Extract<HeldItem, { kind: "weapon" }> \| undefined` | ファイル内 | [src/bot/combat/rangedPolicy.ts:88](../src/bot/combat/rangedPolicy.ts#L88) |
| `findHoldingFlytrap` | 純粋 |  | `Enemy \| undefined` | ファイル内 | [src/game/nextTurnState.ts:56](../src/game/nextTurnState.ts#L56) |
| `findItemGoal` | 純粋 |  | `Position \| undefined` | 公開 | [src/game/enemies/enemyPack.ts:47](../src/game/enemies/enemyPack.ts#L47) |
| `findItemNickname` | 純粋 |  | `string \| undefined` | 公開 | [src/game/items/nicknames.ts:36](../src/game/items/nicknames.ts#L36) |
| `findKnownKind` | 純粋 |  | `ItemKind \| undefined` | 公開 | [src/bot/perception/itemKnowledge.ts:18](../src/bot/perception/itemKnowledge.ts#L18) |
| `findLanguage` | 純粋 |  | `Language \| undefined` | 公開 | [src/shell/i18n/language.ts:36](../src/shell/i18n/language.ts#L36) |
| `findLevelAfterDrain` | 純粋 |  | `{ readonly level: number; readonly experience: number } \| undefined` | ファイル内 | [src/game/enemies/abilities/vitalityDrain.ts:37](../src/game/enemies/abilities/vitalityDrain.ts#L37) |
| `findMisplacedField` | 純粋 |  | `string \| undefined` | 公開 | [src/game/format/crossFieldChecks.ts:8](../src/game/format/crossFieldChecks.ts#L8) |
| `findNearestAwakeEnemy` | 純粋 |  | `SeenEnemy \| undefined` | ファイル内 | [src/bot/combat/rangedPolicy.ts:76](../src/bot/combat/rangedPolicy.ts#L76) |
| `findNearestReachableTarget` | 純粋 |  | `ReachableTarget \| undefined` | 公開 | [src/bot/pathfinding.ts:34](../src/bot/pathfinding.ts#L34) |
| `findOtherEquipped` | 純粋 |  | `EquippableItem \| undefined` | ファイル内 | [src/game/items/equipment/equipment.ts:18](../src/game/items/equipment/equipment.ts#L18) |
| `findPlayableReplay` | 純粋 |  | `Replay \| undefined` | ファイル内 | [src/game/format/saveFormat.ts:60](../src/game/format/saveFormat.ts#L60) |
| `findPlayerRoom` | 純粋 |  | `DungeonRoom \| undefined` | 公開 | [src/game/vision.ts:20](../src/game/vision.ts#L20) |
| `findRoomAt` | 純粋 |  | `DungeonRoom \| undefined` | 公開 | [src/game/vision.ts:7](../src/game/vision.ts#L7) |
| `findRoomDoors` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/passages.ts:65](../src/game/floor/passages.ts#L65) |
| `findRoomExits` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/passages.ts:31](../src/game/floor/passages.ts#L31) |
| `findSearchSpot` | 純粋 |  | `Position \| undefined` | 公開 | [src/bot/searchSpots.ts:112](../src/bot/searchSpots.ts#L112) |
| `findSectionIndex` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/textPages/textPageSteps.ts:57](../src/shell/screens/textPages/textPageSteps.ts#L57) |
| `findSharedFields` | 純粋 |  | `ReadonlySet<string>` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:41](../src/shell/screens/textPages/catalogPages.ts#L41) |
| `findShownBounds` | 純粋 |  | `ShownBounds` | ファイル内 | [src/shell/screens/playing/floorArrivalMap.ts:60](../src/shell/screens/playing/floorArrivalMap.ts#L60) |
| `findShownNickname` | 純粋 |  | `string \| undefined` | 公開 | [src/game/items/nicknames.ts:88](../src/game/items/nicknames.ts#L88) |
| `findStackTarget` | 純粋 |  | `Extract<HeldItem, { kind: "weapon" }> \| undefined` | 公開 | [src/game/items/inventory/inventory.ts:10](../src/game/items/inventory/inventory.ts#L10) |
| `findStairsRefusal` | 純粋 |  | `StairsRefusal \| undefined` | 公開 | [src/game/floor/transitions.ts:73](../src/game/floor/transitions.ts#L73) |
| `findThrowShortcutItem` | 純粋 |  | `HeldItem \| undefined` | 公開 | [src/game/items/throwShortcut.ts:32](../src/game/items/throwShortcut.ts#L32) |
| `findVisibleEnemies` | 純粋 |  | `readonly Enemy[]` | 公開 | [src/game/vision.ts:93](../src/game/vision.ts#L93) |
| `findWornAddStrengthBonuses` | 純粋 |  | `readonly number[]` | 公開 | [src/game/combat/strength.ts:81](../src/game/combat/strength.ts#L81) |
| `findWornRings` | 純粋 |  | `readonly RingItem[]` | 公開 | [src/game/items/rings/rings.ts:22](../src/game/items/rings/rings.ts#L22) |
| `findWorstOpponent` | 純粋 |  | `SeenEnemy \| undefined` | ファイル内 | [src/bot/combat/escapePolicy.ts:68](../src/bot/combat/escapePolicy.ts#L68) |

### `build` (45)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `buildArenaColumns` | 純粋 |  | `number[][]` | 公開 | [src/game/columns.ts:7](../src/game/columns.ts#L7) |
| `buildArenaGameState` | 純粋 |  | `GameState` | 公開 | [src/game/initialState.ts:86](../src/game/initialState.ts#L86) |
| `buildBanner` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/gameEnd/victoryPage.tsx:18](../src/shell/screens/gameEnd/victoryPage.tsx#L18) |
| `buildCatalogHtml` | 純粋 |  | `string` | 公開 | [src/shell/catalog/catalogHtml.ts:96](../src/shell/catalog/catalogHtml.ts#L96) |
| `buildCatalogMarkdown` | 純粋 |  | `string` | 公開 | [src/shell/catalog/catalog.ts:68](../src/shell/catalog/catalog.ts#L68) |
| `buildCatalogPages` | 純粋 |  | `readonly CatalogPage[]` | 公開 | [src/shell/screens/textPages/catalogPages.ts:100](../src/shell/screens/textPages/catalogPages.ts#L100) |
| `buildCatalogSections` | 純粋 |  | `readonly CatalogSection[]` | 公開 | [src/shell/catalog/catalogEntries.ts:114](../src/shell/catalog/catalogEntries.ts#L114) |
| `buildCliPlatform` | 純粋 |  | `Platform` | 公開 | [src/shell/platform/cliPlatform.ts:34](../src/shell/platform/cliPlatform.ts#L34) |
| `buildDungeonGameState` | 純粋 |  | `GameState` | 公開 | [src/game/initialState.ts:137](../src/game/initialState.ts#L137) |
| `buildEmptyColumns` | 純粋 |  | `number[][]` | 公開 | [src/game/columns.ts:14](../src/game/columns.ts#L14) |
| `buildEnemySection` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:35](../src/shell/catalog/catalog.ts#L35) |
| `buildEquipmentSection` | 純粋 |  | `string` | 公開 | [src/shell/catalog/equipmentSection.ts:50](../src/shell/catalog/equipmentSection.ts#L50) |
| `buildEventLog` | 純粋 |  | `readonly GameEvent[]` | 公開 | [src/game/events.ts:915](../src/game/events.ts#L915) |
| `buildFloorItem` | 純粋 |  | `Item` | 公開 | [src/game/items/inventory/heldItemFactory.ts:52](../src/game/items/inventory/heldItemFactory.ts#L52) |
| `buildFloorLayout` | 純粋 |  | `FloorLayout` | 公開 | [src/game/floor/layout.ts:70](../src/game/floor/layout.ts#L70) |
| `buildFloorRing` | 純粋 |  | `Item` | 公開 | [src/game/items/identityRolls.ts:64](../src/game/items/identityRolls.ts#L64) |
| `buildFrameGrid` | 純粋 |  | `Cell[][]` | 公開 | [src/game/emoji/frame.ts:94](../src/game/emoji/frame.ts#L94) |
| `buildGlossaryMarkdown` | 純粋 |  | `string` | 公開 | [src/shell/i18n/glossary.ts:126](../src/shell/i18n/glossary.ts#L126) |
| `buildGroundRow` | 純粋 |  | `string` | 公開 | [src/shell/screens/gameEnd/tombstone.ts:103](../src/shell/screens/gameEnd/tombstone.ts#L103) |
| `buildIncomingGrid` | 純粋 |  | `Cell[][]` | 公開 | [src/shell/screens/playing/floorArrivalMap.ts:83](../src/shell/screens/playing/floorArrivalMap.ts#L83) |
| `buildInitialBotKnowledge` | 純粋 |  | `BotKnowledge` | 公開 | [src/bot/perception/knowledge.ts:34](../src/bot/perception/knowledge.ts#L34) |
| `buildInitialBotMemory` | 純粋 |  | `BotMemory` | 公開 | [src/bot/memory.ts:34](../src/bot/memory.ts#L34) |
| `buildItemSection` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:45](../src/shell/catalog/catalog.ts#L45) |
| `buildLicensePages` | 純粋 |  | `readonly (readonly PageLine[])[]` | 公開 | [src/shell/screens/textPages/licensePages.ts:26](../src/shell/screens/textPages/licensePages.ts#L26) |
| `buildManualPages` | 純粋 |  | `readonly (readonly PageLine[])[]` | 公開 | [src/shell/screens/textPages/manualPages.ts:31](../src/shell/screens/textPages/manualPages.ts#L31) |
| `buildPassageMap` | 純粋 |  | `PassageMap` | 公開 | [src/game/floor/passages.ts:75](../src/game/floor/passages.ts#L75) |
| `buildProgressSignature` | 純粋 |  | `string` | ファイル内 | [src/bot/memory.ts:71](../src/bot/memory.ts#L71) |
| `buildRankingContent` | 純粋 |  | `string` | 公開 | [src/shell/ranking/rankingFormat.ts:25](../src/shell/ranking/rankingFormat.ts#L25) |
| `buildRankingEntry` | 純粋 |  | `RankingEntry \| undefined` | 公開 | [src/shell/ranking/ranking.ts:52](../src/shell/ranking/ranking.ts#L52) |
| `buildReplayFileContent` | 純粋 |  | `string` | 公開 | [src/game/format/replayFormat.ts:17](../src/game/format/replayFormat.ts#L17) |
| `buildReplayGameState` | 純粋 |  | `GameState` | 公開 | [src/game/format/replay.ts:25](../src/game/format/replay.ts#L25) |
| `buildReplayPlayback` | 純粋 |  | `ReplayPlayback` | 公開 | [src/shell/screens/replay/replayPlayback.ts:29](../src/shell/screens/replay/replayPlayback.ts#L29) |
| `buildRoomDoors` | 純粋 |  | `Readonly<Record<string, number>>` | 公開 | [src/game/floor/terrain/roomShape.ts:22](../src/game/floor/terrain/roomShape.ts#L22) |
| `buildSaveFileContent` | 純粋 |  | `string` | 公開 | [src/game/format/saveFormat.ts:39](../src/game/format/saveFormat.ts#L39) |
| `buildSectionPages` | 純粋 |  | `readonly CatalogPage[]` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:73](../src/shell/screens/textPages/catalogPages.ts#L73) |
| `buildSetupScreen` | 純粋 |  | `Screen` | 公開 | [src/shell/screens/title/setupSteps.ts:26](../src/shell/screens/title/setupSteps.ts#L26) |
| `buildSpawnedEnemy` | 純粋 |  | `Enemy` | 公開 | [src/game/floor/enemies.ts:92](../src/game/floor/enemies.ts#L92) |
| `buildStartingInventory` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/startingInventory.ts:10](../src/game/items/startingInventory.ts#L10) |
| `buildStepDistanceMap` | 純粋 |  | `ReadonlyMap<string, number>` | 公開 | [src/bot/pathfinding.ts:92](../src/bot/pathfinding.ts#L92) |
| `buildTextPages` | 純粋 |  | `TextPages` | 公開 | [src/shell/screens/textPages/textPages.ts:31](../src/shell/screens/textPages/textPages.ts#L31) |
| `buildTitleLogoRows` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/title/titleLogo.ts:86](../src/shell/screens/title/titleLogo.ts#L86) |
| `buildTombstoneRows` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/gameEnd/tombstone.ts:78](../src/shell/screens/gameEnd/tombstone.ts#L78) |
| `buildTrapSection` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalog.ts:58](../src/shell/catalog/catalog.ts#L58) |
| `buildTurnLogEntry` | 純粋 |  | `TurnLogEntry` | 公開 | [src/bot/log.ts:32](../src/bot/log.ts#L32) |
| `buildUnexploredColumns` | 純粋 |  | `boolean[][]` | 公開 | [src/game/columns.ts:22](../src/game/columns.ts#L22) |

### `(コンポーネント名)` (33)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `App` | フック | useLanguage, useState, useGameSession, useInventoryInteraction, useRanking, useReplayPlayback, useFloorArrival, useReveal, useTerminalSize, useScreenEffects, useAppInput | `-` | 公開 | [src/shell/screens/app.tsx:30](../src/shell/screens/app.tsx#L30) |
| `HpGauge` | フック | useHpTrailCells | `-` | 公開 | [src/shell/screens/playing/hpGauge.tsx:32](../src/shell/screens/playing/hpGauge.tsx#L32) |
| `LogLines` | フック | useLogScroll | `-` | 公開 | [src/shell/screens/playing/logLines.tsx:140](../src/shell/screens/playing/logLines.tsx#L140) |
| `TitleScreen` | フック | useFrameCount, useSkippedOnInput | `-` | 公開 | [src/shell/screens/title/titleScreen.tsx:75](../src/shell/screens/title/titleScreen.tsx#L75) |
| `CatalogCover` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/textPages/textPage.tsx:89](../src/shell/screens/textPages/textPage.tsx#L89) |
| `CursorRow` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/inventory/heldItemRows.tsx:14](../src/shell/inventory/heldItemRows.tsx#L14) |
| `DiscoveriesOverlay` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/playing/discoveriesOverlay.tsx:28](../src/shell/screens/playing/discoveriesOverlay.tsx#L28) |
| `EventLogOverlay` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/playing/eventLogOverlay.tsx:15](../src/shell/screens/playing/eventLogOverlay.tsx#L15) |
| `FloorArrivalOverlay` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/playing/floorArrivalView.tsx:55](../src/shell/screens/playing/floorArrivalView.tsx#L55) |
| `FloorName` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/playing/floorArrivalView.tsx:30](../src/shell/screens/playing/floorArrivalView.tsx#L30) |
| `GameEndView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/gameEnd/gameEndView.tsx:147](../src/shell/screens/gameEnd/gameEndView.tsx#L147) |
| `GameScreen` | 純粋 | JSXを返す | `-` | 公開 | [src/renderer/GameScreen.tsx:15](../src/renderer/GameScreen.tsx#L15) |
| `GameView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/playing/gameView.tsx:53](../src/shell/screens/playing/gameView.tsx#L53) |
| `HeldItemRowList` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/inventory/heldItemRows.tsx:56](../src/shell/inventory/heldItemRows.tsx#L56) |
| `HungerStageLabel` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/playing/statusBar.tsx:34](../src/shell/screens/playing/statusBar.tsx#L34) |
| `InputLine` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/title/setupScreen.tsx:21](../src/shell/screens/title/setupScreen.tsx#L21) |
| `InventoryOverlay` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/inventory/inventoryOverlay.tsx:26](../src/shell/inventory/inventoryOverlay.tsx#L26) |
| `LanguageScreen` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/title/languageScreen.tsx:22](../src/shell/screens/title/languageScreen.tsx#L22) |
| `MapRow` | 純粋 | JSXを返す | `-` | 公開 | [src/renderer/MapRow.tsx:28](../src/renderer/MapRow.tsx#L28) |
| `QuitNotice` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/gameEnd/gameEndView.tsx:80](../src/shell/screens/gameEnd/gameEndView.tsx#L80) |
| `RankingScreen` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/ranking/rankingScreen.tsx:34](../src/shell/ranking/rankingScreen.tsx#L34) |
| `ReplayView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/replay/replayView.tsx:42](../src/shell/screens/replay/replayView.tsx#L42) |
| `REVEALED` | 純粋 |  | `-` | 公開 | [src/shell/screens/gameEnd/reveal.ts:40](../src/shell/screens/gameEnd/reveal.ts#L40) |
| `RunView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/playing/runView.tsx:34](../src/shell/screens/playing/runView.tsx#L34) |
| `SalesPage` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/gameEnd/salesPage.tsx:62](../src/shell/screens/gameEnd/salesPage.tsx#L62) |
| `ScreenView` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/screenView.tsx:41](../src/shell/screens/screenView.tsx#L41) |
| `SetupScreen` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/title/setupScreen.tsx:37](../src/shell/screens/title/setupScreen.tsx#L37) |
| `StatusBar` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/playing/statusBar.tsx:132](../src/shell/screens/playing/statusBar.tsx#L132) |
| `TerminalTooSmall` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/terminalFit.tsx:50](../src/shell/screens/terminalFit.tsx#L50) |
| `TextPage` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/textPages/textPage.tsx:39](../src/shell/screens/textPages/textPage.tsx#L39) |
| `TitleMenu` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/title/titleMenu.tsx:56](../src/shell/screens/title/titleMenu.tsx#L56) |
| `Tombstone` | 純粋 | JSXを返す | `-` | ファイル内 | [src/shell/screens/gameEnd/gameEndView.tsx:43](../src/shell/screens/gameEnd/gameEndView.tsx#L43) |
| `VictoryPage` | 純粋 | JSXを返す | `-` | 公開 | [src/shell/screens/gameEnd/victoryPage.tsx:33](../src/shell/screens/gameEnd/victoryPage.tsx#L33) |

### `draw` (32)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `drawInt` | 外側を書き換え | current | `-` | メソッド | [src/rng.ts:75](../src/rng.ts#L75) |
| `drawItem` | 外側を書き換え | floorsWithoutFood, nextItemId | `Item` | 内側(drawTreasureRoom) | [src/game/floor/treasureRoom.ts:73](../src/game/floor/treasureRoom.ts#L73) |
| `drawDistinct` | 純粋 |  | `Record<Kind, number>` | ファイル内 | [src/game/items/appearances.ts:47](../src/game/items/appearances.ts#L47) |
| `drawEnemyKindForFloor` | 純粋 |  | `EnemyKind` | 公開 | [src/game/floor/enemies.ts:51](../src/game/floor/enemies.ts#L51) |
| `drawEnemyKindOnce` | 純粋 |  | `EnemyKind` | ファイル内 | [src/game/floor/enemies.ts:28](../src/game/floor/enemies.ts#L28) |
| `drawFloorItems` | 純粋 |  | `FloorItems` | 公開 | [src/game/floor/items.ts:60](../src/game/floor/items.ts#L60) |
| `drawFloorTraps` | 純粋 |  | `readonly Trap[]` | 公開 | [src/game/floor/traps.ts:17](../src/game/floor/traps.ts#L17) |
| `drawGoldAmount` | 純粋 |  | `number` | 公開 | [src/game/floor/rooms.ts:29](../src/game/floor/rooms.ts#L29) |
| `drawGoneCells` | 純粋 |  | `ReadonlySet<number>` | ファイル内 | [src/game/floor/terrain/levelRooms.ts:55](../src/game/floor/terrain/levelRooms.ts#L55) |
| `drawHiddenTiles` | 純粋 |  | `readonly HiddenTile[]` | 公開 | [src/game/floor/terrain/hiddenTiles.ts:25](../src/game/floor/terrain/hiddenTiles.ts#L25) |
| `drawIsWithinPercent` | 純粋 |  | `boolean` | 公開 | [src/rng.ts:105](../src/rng.ts#L105) |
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

### `roll` (17)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `rollBelow` | 純粋 |  | `number` | ファイル内 | [src/game/floor/treasureRoom.ts:25](../src/game/floor/treasureRoom.ts#L25) |
| `rollBoltDamage` | 純粋 |  | `{ damage: number; state: GameState }` | ファイル内 | [src/game/items/wands/boltWands.ts:23](../src/game/items/wands/boltWands.ts#L23) |
| `rollDamageDice` | 純粋 |  | `DamageRoll` | 公開 | [src/game/combat/damage.ts:31](../src/game/combat/damage.ts#L31) |
| `rollFlameDamage` | 純粋 |  | `{ readonly damage: number; readonly rng: RngState }` | ファイル内 | [src/game/enemies/abilities/dragonFlameFlight.ts:28](../src/game/enemies/abilities/dragonFlameFlight.ts#L28) |
| `rollFoundBonus` | 純粋 |  | `{ readonly cursed: boolean; readonly bonus: number }` | 公開 | [src/game/items/identityRolls.ts:40](../src/game/items/identityRolls.ts#L40) |
| `rollGoldPileAmount` | 純粋 |  | `{ readonly amount: number; readonly rng: RngState }` | ファイル内 | [src/game/enemies/abilities/enemyFlee.ts:58](../src/game/enemies/abilities/enemyFlee.ts#L58) |
| `rollIsCarryingItem` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/enemyPack.ts:30](../src/game/enemies/enemyPack.ts#L30) |
| `rollIsDeepEnough` | 純粋 |  | `boolean` | 内側(drawHiddenTiles) | [src/game/floor/terrain/hiddenTiles.ts:32](../src/game/floor/terrain/hiddenTiles.ts#L32) |
| `rollIsWithinPercent` | 純粋 |  | `PercentRoll` | 公開 | [src/rng.ts:96](../src/rng.ts#L96) |
| `rollIsZero` | 純粋 |  | `{ readonly zero: boolean; readonly rng: RngState }` | ファイル内 | [src/game/enemies/abilities/dragonFlame.ts:11](../src/game/enemies/abilities/dragonFlame.ts#L11) |
| `rollItemAppearances` | 純粋 |  | `ItemAppearances` | 公開 | [src/game/items/appearances.ts:94](../src/game/items/appearances.ts#L94) |
| `rollPassageEnd` | 純粋 |  | `Point` | ファイル内 | [src/game/floor/terrain/levelPassages.ts:37](../src/game/floor/terrain/levelPassages.ts#L37) |
| `rollPlayerDamage` | 純粋 |  | `DamageRoll` | ファイル内 | [src/game/combat/combat.ts:104](../src/game/combat/combat.ts#L104) |
| `rollRogue` | 純粋 |  | `number` | 公開 | [src/game/floor/terrain/levelRooms.ts:40](../src/game/floor/terrain/levelRooms.ts#L40) |
| `rollToHit` | 純粋 |  | `HitRoll` | 公開 | [src/game/combat/damage.ts:20](../src/game/combat/damage.ts#L20) |
| `rollTrapDamage` | 純粋 |  | `{ readonly damage: number; readonly rng: RngState }` | ファイル内 | [src/game/traps/trapTrigger.ts:21](../src/game/traps/trapTrigger.ts#L21) |
| `rollWake` | 純粋 |  | `WakeRoll` | ファイル内 | [src/game/enemies/wakeMonster.ts:56](../src/game/enemies/wakeMonster.ts#L56) |

### `use` (15)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `useAppInput` | フック | useInput | `void` | 公開 | [src/shell/screens/useAppInput.ts:35](../src/shell/screens/useAppInput.ts#L35) |
| `useFloorArrival` | フック | useAnimationClock | `FloorArrival` | 公開 | [src/shell/screens/playing/floorArrivalView.tsx:111](../src/shell/screens/playing/floorArrivalView.tsx#L111) |
| `useHpTrailCells` | フック | useState, useAnimationClock | `number` | 公開 | [src/shell/screens/playing/hpTrail.ts:52](../src/shell/screens/playing/hpTrail.ts#L52) |
| `useInventoryInteraction` | フック | useState | `InventoryInteraction` | 公開 | [src/shell/inventory/inventoryInteraction.ts:36](../src/shell/inventory/inventoryInteraction.ts#L36) |
| `useLanguage` | フック | useState, useMemo | `LanguageHold` | 公開 | [src/shell/i18n/useLanguage.ts:29](../src/shell/i18n/useLanguage.ts#L29) |
| `useRanking` | フック | useState | `RankingHold` | 公開 | [src/shell/ranking/useRanking.ts:28](../src/shell/ranking/useRanking.ts#L28) |
| `useReveal` | フック | useAnimationClock | `RevealProgress` | 公開 | [src/shell/screens/gameEnd/useReveal.ts:15](../src/shell/screens/gameEnd/useReveal.ts#L15) |
| `useScreenEffects` | フック | useApp | `ScreenEffects` | 公開 | [src/shell/screens/useScreenEffects.ts:33](../src/shell/screens/useScreenEffects.ts#L33) |
| `useSkippedOnInput` | フック | useState | `boolean` | ファイル内 | [src/shell/screens/title/titleScreen.tsx:54](../src/shell/screens/title/titleScreen.tsx#L54) |
| `useTerminalSize` | フック | useStdout, useState, useEffect | `TerminalSize \| undefined` | 公開 | [src/shell/screens/terminalFit.tsx:37](../src/shell/screens/terminalFit.tsx#L37) |
| `useAnimationClock` | 副作用 | 外部: Date.now, clearInterval | `AnimationClock` | 公開 | [src/shell/screens/useAnimationClock.ts:28](../src/shell/screens/useAnimationClock.ts#L28) |
| `useFrameCount` | 副作用 | 外部: clearInterval | `number` | ファイル内 | [src/shell/screens/title/titleScreen.tsx:36](../src/shell/screens/title/titleScreen.tsx#L36) |
| `useGameSession` | 副作用 | 引数を省いたとき: Date.now | `GameSessionHold` | 公開 | [src/shell/useGameSession.ts:76](../src/shell/useGameSession.ts#L76) |
| `useLogScroll` | 副作用 | 外部: clearTimeout | `LogScroll` | ファイル内 | [src/shell/screens/playing/logLines.tsx:107](../src/shell/screens/playing/logLines.tsx#L107) |
| `useReplayPlayback` | 副作用 | 外部: clearTimeout | `ReplayHold` | 公開 | [src/shell/screens/replay/useReplayPlayback.ts:38](../src/shell/screens/replay/useReplayPlayback.ts#L38) |

### `count` (14)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `countFoundSecrets` | 純粋 |  | `number` | ファイル内 | [src/shell/dash.ts:132](../src/shell/dash.ts#L132) |
| `countHeld` | 純粋 |  | `number` | ファイル内 | [src/game/items/identification.ts:20](../src/game/items/identification.ts#L20) |
| `countNewEvents` | 純粋 |  | `number` | 公開 | [src/shell/screens/playing/logLines.tsx:44](../src/shell/screens/playing/logLines.tsx#L44) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/screens/playing/statusBar.tsx:75](../src/shell/screens/playing/statusBar.tsx#L75) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/screens/playing/statusBar.tsx:81](../src/shell/screens/playing/statusBar.tsx#L81) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/screens/playing/statusBar.tsx:87](../src/shell/screens/playing/statusBar.tsx#L87) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/screens/playing/statusBar.tsx:93](../src/shell/screens/playing/statusBar.tsx#L93) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/screens/playing/statusBar.tsx:101](../src/shell/screens/playing/statusBar.tsx#L101) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/screens/playing/statusBar.tsx:108](../src/shell/screens/playing/statusBar.tsx#L108) |
| `countRemainingTurns` | 純粋 |  | `-` | メソッド | [src/shell/screens/playing/statusBar.tsx:114](../src/shell/screens/playing/statusBar.tsx#L114) |
| `countSearches` | 純粋 |  | `number` | ファイル内 | [src/bot/memory.ts:56](../src/bot/memory.ts#L56) |
| `countSeenCells` | 純粋 |  | `number` | ファイル内 | [src/bot/memory.ts:46](../src/bot/memory.ts#L46) |
| `countSeenEnemies` | 純粋 |  | `number` | ファイル内 | [src/shell/dash.ts:129](../src/shell/dash.ts#L129) |
| `countUnseenBeyond` | 純粋 |  | `number` | ファイル内 | [src/bot/searchSpots.ts:54](../src/bot/searchSpots.ts#L54) |

### `save` (14)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `saveGame` | 画面の状態 | setSavedRun | `-` | メソッド | [src/shell/screens/app.tsx:54](../src/shell/screens/app.tsx#L54) |
| `saveLanguage` | 画面の状態 | setLanguage | `-` | メソッド | [src/shell/i18n/useLanguage.ts:41](../src/shell/i18n/useLanguage.ts#L41) |
| `saveReplay` | 画面の状態 | setReplay | `void` | 内側(useReplayPlayback) | [src/shell/screens/replay/useReplayPlayback.ts:84](../src/shell/screens/replay/useReplayPlayback.ts#L84) |
| `saveGameState` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/platform/saveFile.ts:16](../src/shell/platform/saveFile.ts#L16) |
| `saveLanguage` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/i18n/languageFile.ts:23](../src/shell/i18n/languageFile.ts#L23) |
| `savePlayerName` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/ranking/rankingFile.ts:30](../src/shell/ranking/rankingFile.ts#L30) |
| `saveRanking` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/ranking/rankingFile.ts:56](../src/shell/ranking/rankingFile.ts#L56) |
| `saveReplay` | 副作用 | 外部: mkdirSync, writeFileSync | `void` | 公開 | [src/shell/platform/replayFile.ts:16](../src/shell/platform/replayFile.ts#L16) |
| `saveRunToRanking` | 副作用 | 外部: Date.now | `void` | 内側(useRanking) | [src/shell/ranking/useRanking.ts:34](../src/shell/ranking/useRanking.ts#L34) |
| `saveGame` | 副作用(間接) | 呼ぶ: saveGameState | `-` | メソッド | [src/shell/platform/cliPlatform.ts:50](../src/shell/platform/cliPlatform.ts#L50) |
| `saveLanguage` | 副作用(間接) | 呼ぶ: saveLanguage | `-` | メソッド | [src/shell/platform/cliPlatform.ts:47](../src/shell/platform/cliPlatform.ts#L47) |
| `savePlayerName` | 副作用(間接) | 呼ぶ: savePlayerName | `-` | メソッド | [src/shell/platform/cliPlatform.ts:57](../src/shell/platform/cliPlatform.ts#L57) |
| `saveRanking` | 副作用(間接) | 呼ぶ: saveRanking | `-` | メソッド | [src/shell/platform/cliPlatform.ts:59](../src/shell/platform/cliPlatform.ts#L59) |
| `saveReplay` | 副作用(間接) | 呼ぶ: saveReplay | `-` | メソッド | [src/shell/platform/cliPlatform.ts:53](../src/shell/platform/cliPlatform.ts#L53) |

### `pick` (13)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `pickArenaStairs` | 純粋 |  | `Stairs` | 公開 | [src/game/columns.ts:38](../src/game/columns.ts#L38) |
| `pickArmorToEquip` | 純粋 |  | `number \| undefined` | 公開 | [src/bot/items/equipmentPolicy.ts:102](../src/bot/items/equipmentPolicy.ts#L102) |
| `pickByWeight` | 純粋 |  | `Entry` | 公開 | [src/game/floor/spawnTable.ts:132](../src/game/floor/spawnTable.ts#L132) |
| `pickConfusedStep` | 純粋 |  | `{ readonly target: Position \| undefined; readonly state: GameState }` | ファイル内 | [src/game/nextTurnState.ts:77](../src/game/nextTurnState.ts#L77) |
| `pickFallPosition` | 純粋 |  | `Position \| undefined` | ファイル内 | [src/game/enemies/deathDrops.ts:50](../src/game/enemies/deathDrops.ts#L50) |
| `pickFloorDecoration` | 純粋 |  | `string` | 公開 | [src/shell/screens/playing/floorArrival.ts:105](../src/shell/screens/playing/floorArrival.ts#L105) |
| `pickHallucinated` | 純粋 |  | `T` | 公開 | [src/game/enemies/hallucination.ts:16](../src/game/enemies/hallucination.ts#L16) |
| `pickHallucinatedEnemyKind` | 純粋 |  | `EnemyKind` | 公開 | [src/game/enemies/hallucination.ts:31](../src/game/enemies/hallucination.ts#L31) |
| `pickIdentifyTarget` | 純粋 |  | `number \| undefined` | ファイル内 | [src/bot/items/itemUsePolicy.ts:102](../src/bot/items/itemUsePolicy.ts#L102) |
| `pickNeighbour` | 純粋 |  | `number \| undefined` | 内側(drawLevelPassages) | [src/game/floor/terrain/levelPassages.ts:146](../src/game/floor/terrain/levelPassages.ts#L146) |
| `pickRingToEquip` | 純粋 |  | `number \| undefined` | 公開 | [src/bot/items/equipmentPolicy.ts:136](../src/bot/items/equipmentPolicy.ts#L136) |
| `pickWandererTile` | 純粋 |  | `Position \| undefined` | ファイル内 | [src/game/turnEnd/wanderer.ts:32](../src/game/turnEnd/wanderer.ts#L32) |
| `pickWeaponToEquip` | 純粋 |  | `number \| undefined` | 公開 | [src/bot/items/equipmentPolicy.ts:70](../src/bot/items/equipmentPolicy.ts#L70) |

### `load` (10)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `loadLanguage` | 副作用 | 外部: readFileSync | `Language \| undefined` | 公開 | [src/shell/i18n/languageFile.ts:13](../src/shell/i18n/languageFile.ts#L13) |
| `loadPlayerName` | 副作用 | 外部: readFileSync | `string \| undefined` | 公開 | [src/shell/ranking/rankingFile.ts:19](../src/shell/ranking/rankingFile.ts#L19) |
| `loadRanking` | 副作用 | 外部: readFileSync | `readonly RankingEntry[]` | 公開 | [src/shell/ranking/rankingFile.ts:43](../src/shell/ranking/rankingFile.ts#L43) |
| `loadReplay` | 副作用 | 外部: readFileSync | `Replay \| undefined` | 公開 | [src/shell/platform/replayFile.ts:29](../src/shell/platform/replayFile.ts#L29) |
| `loadSavedGameState` | 副作用 | 外部: readFileSync, rmSync | `LoadSaveOutcome` | 公開 | [src/shell/platform/saveFile.ts:43](../src/shell/platform/saveFile.ts#L43) |
| `loadLanguage` | 副作用(間接) | 呼ぶ: loadLanguage | `-` | メソッド | [src/shell/platform/cliPlatform.ts:42](../src/shell/platform/cliPlatform.ts#L42) |
| `loadPlayerName` | 副作用(間接) | 呼ぶ: loadPlayerName | `-` | メソッド | [src/shell/platform/cliPlatform.ts:56](../src/shell/platform/cliPlatform.ts#L56) |
| `loadRanking` | 副作用(間接) | 呼ぶ: loadRanking | `-` | メソッド | [src/shell/platform/cliPlatform.ts:58](../src/shell/platform/cliPlatform.ts#L58) |
| `loadReplay` | 副作用(間接) | 呼ぶ: loadReplay | `-` | メソッド | [src/shell/platform/cliPlatform.ts:52](../src/shell/platform/cliPlatform.ts#L52) |
| `loadSave` | 副作用(間接) | 呼ぶ: loadSavedGameState | `-` | メソッド | [src/shell/platform/cliPlatform.ts:49](../src/shell/platform/cliPlatform.ts#L49) |

### `decide` (9)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `decideAction` | 純粋 |  | `BotDecision` | 公開 | [src/bot/policy.ts:186](../src/bot/policy.ts#L186) |
| `decideBlindStep` | 純粋 |  | `BlindDecision` | 公開 | [src/bot/combat/combatPolicy.ts:88](../src/bot/combat/combatPolicy.ts#L88) |
| `decideEscape` | 純粋 |  | `EscapeDecision \| undefined` | 公開 | [src/bot/combat/escapePolicy.ts:147](../src/bot/combat/escapePolicy.ts#L147) |
| `decideGoalStep` | 純粋 |  | `BotDecision` | ファイル内 | [src/bot/policy.ts:49](../src/bot/policy.ts#L49) |
| `decideIdentifyByUse` | 純粋 |  | `ItemUseDecision \| undefined` | ファイル内 | [src/bot/items/itemUsePolicy.ts:130](../src/bot/items/itemUsePolicy.ts#L130) |
| `decideItemToUse` | 純粋 |  | `ItemUseDecision \| undefined` | 公開 | [src/bot/items/itemUsePolicy.ts:193](../src/bot/items/itemUsePolicy.ts#L193) |
| `decideKnownItemUse` | 純粋 |  | `ItemUseDecision \| undefined` | ファイル内 | [src/bot/items/itemUsePolicy.ts:48](../src/bot/items/itemUsePolicy.ts#L48) |
| `decideRangedAttack` | 純粋 |  | `RangedDecision \| undefined` | 公開 | [src/bot/combat/rangedPolicy.ts:128](../src/bot/combat/rangedPolicy.ts#L128) |
| `decideWithMemory` | 純粋 |  | `BotDecision` | ファイル内 | [src/bot/policy.ts:133](../src/bot/policy.ts#L133) |

### `has` (9)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `hasDirectionPrompt` | 純粋 |  | `boolean` | 公開 | [src/game/inventoryKeymap.ts:90](../src/game/inventoryKeymap.ts#L90) |
| `hasEquippedRing` | 純粋 |  | `boolean` | 公開 | [src/game/items/rings/rings.ts:27](../src/game/items/rings/rings.ts#L27) |
| `hasFought` | 純粋 |  | `boolean` | ファイル内 | [src/bot/perception/enemySightings.ts:73](../src/bot/perception/enemySightings.ts#L73) |
| `hasItemIdentity` | 純粋 |  | `kind is EquipmentItemKind \| WandKind` | 公開 | [src/game/events.ts:221](../src/game/events.ts#L221) |
| `hasRuleAbove` | 純粋 |  | `boolean` | 公開 | [src/shell/screens/title/titleMenu.tsx:34](../src/shell/screens/title/titleMenu.tsx#L34) |
| `hasSameStyle` | 純粋 |  | `boolean` | ファイル内 | [src/renderer/runs.ts:18](../src/renderer/runs.ts#L18) |
| `hasTeleported` | 純粋 |  | `boolean` | ファイル内 | [src/shell/stairsChoice.ts:36](../src/shell/stairsChoice.ts#L36) |
| `hasThingAt` | 純粋 |  | `boolean` | ファイル内 | [src/shell/dash.ts:57](../src/shell/dash.ts#L57) |
| `hasWayOut` | 純粋 |  | `boolean` | 内側(findRoomExits) | [src/game/floor/passages.ts:37](../src/game/floor/passages.ts#L37) |

### `list` (9)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `listDiscoveredKinds` | 純粋 |  | `readonly ItemKind[]` | 公開 | [src/game/items/nicknames.ts:116](../src/game/items/nicknames.ts#L116) |
| `listDisguisesOn` | 純粋 |  | `readonly XerocDisguise[]` | ファイル内 | [src/game/emoji/enemyCells.ts:20](../src/game/emoji/enemyCells.ts#L20) |
| `listGameEndPages` | 純粋 |  | `readonly GameEndPage[]` | 公開 | [src/shell/screens/gameEnd/gameEndSteps.ts:18](../src/shell/screens/gameEnd/gameEndSteps.ts#L18) |
| `listInscription` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/screens/gameEnd/tombstone.ts:54](../src/shell/screens/gameEnd/tombstone.ts#L54) |
| `listItemSales` | 純粋 |  | `readonly ItemSale[]` | 公開 | [src/game/score.ts:22](../src/game/score.ts#L22) |
| `listItemVerbs` | 純粋 |  | `readonly ItemVerb[]` | 公開 | [src/game/inventoryKeymap.ts:57](../src/game/inventoryKeymap.ts#L57) |
| `listLogLines` | 純粋 |  | `readonly LogLine[]` | 公開 | [src/shell/screens/playing/logLines.tsx:68](../src/shell/screens/playing/logLines.tsx#L68) |
| `listSaleLines` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/gameEnd/salesPage.tsx:27](../src/shell/screens/gameEnd/salesPage.tsx#L27) |
| `listTitleMenu` | 純粋 |  | `readonly TitleMenuItem[]` | 公開 | [src/shell/screens/title/titleSteps.ts:27](../src/shell/screens/title/titleSteps.ts#L27) |

### `parse` (9)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `parseCatalogSections` | 純粋 |  | `readonly CatalogSection[]` | 公開 | [src/shell/catalog/catalogEntries.ts:75](../src/shell/catalog/catalogEntries.ts#L75) |
| `parseEntry` | 純粋 |  | `RankingEntry \| undefined` | ファイル内 | [src/shell/ranking/rankingFormat.ts:28](../src/shell/ranking/rankingFormat.ts#L28) |
| `parseLanguageArgument` | 純粋 |  | `Language \| undefined` | 公開 | [src/shell/i18n/language.ts:49](../src/shell/i18n/language.ts#L49) |
| `parseRankingContent` | 純粋 |  | `Result<readonly RankingEntry[], "malformed">` | 公開 | [src/shell/ranking/rankingFormat.ts:51](../src/shell/ranking/rankingFormat.ts#L51) |
| `parseReplayFileContent` | 純粋 |  | `Result<Replay, ReplayFileError>` | 公開 | [src/game/format/replayFormat.ts:29](../src/game/format/replayFormat.ts#L29) |
| `parseSaveFileContent` | 純粋 |  | `Result<SavedRun, SaveFileError>` | 公開 | [src/game/format/saveFormat.ts:81](../src/game/format/saveFormat.ts#L81) |
| `parseSeedArgument` | 純粋 |  | `number \| undefined` | 公開 | [src/shell/platform/cliArgs.ts:10](../src/shell/platform/cliArgs.ts#L10) |
| `parseSeedText` | 純粋 |  | `number \| undefined \| null` | 公開 | [src/shell/screens/title/setupSteps.ts:41](../src/shell/screens/title/setupSteps.ts#L41) |
| `parseTerminalProfile` | 純粋 |  | `TerminalProfile` | 公開 | [src/renderer/terminalProfile.ts:57](../src/renderer/terminalProfile.ts#L57) |

### `can` (6)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `canFlyAgain` | 純粋 |  | `boolean` | 公開 | [src/game/enemies/turn/enemyFlight.ts:29](../src/game/enemies/turn/enemyFlight.ts#L29) |
| `canNicknameItem` | 純粋 |  | `boolean` | 公開 | [src/game/items/nicknames.ts:28](../src/game/items/nicknames.ts#L28) |
| `canSeeEnemy` | 純粋 |  | `boolean` | 公開 | [src/game/vision.ts:146](../src/game/vision.ts#L146) |
| `canSeeInvisible` | 純粋 |  | `boolean` | 公開 | [src/game/vision.ts:122](../src/game/vision.ts#L122) |
| `canStepBetween` | 純粋 |  | `boolean` | 公開 | [src/game/directions.ts:41](../src/game/directions.ts#L41) |
| `canThrowItem` | 純粋 |  | `boolean` | 公開 | [src/game/inventoryKeymap.ts:39](../src/game/inventoryKeymap.ts#L39) |

### `remove` (6)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `removeControlCharacters` | 純粋 |  | `string` | 公開 | [src/shell/screens/typedText.ts:14](../src/shell/screens/typedText.ts#L14) |
| `removeDisguise` | 純粋 |  | `Enemy` | 公開 | [src/game/enemies/abilities/xerocDisguise.ts:45](../src/game/enemies/abilities/xerocDisguise.ts#L45) |
| `removeHeldItem` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:38](../src/game/items/inventory/inventory.ts#L38) |
| `removeHeldItemAtIndex` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:56](../src/game/items/inventory/inventory.ts#L56) |
| `removeOneOf` | 純粋 |  | `readonly HeldItem[]` | ファイル内 | [src/game/enemies/abilities/enemyFlee.ts:44](../src/game/enemies/abilities/enemyFlee.ts#L44) |
| `removeSuffix` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogEntries.ts:17](../src/shell/catalog/catalogEntries.ts#L17) |

### `with` (5)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `withEvents` | 純粋 |  | `T` | 公開 | [src/game/events.ts:940](../src/game/events.ts#L940) |
| `withGated` | 純粋 |  | `SessionHold` | ファイル内 | [src/shell/useGameSession.ts:62](../src/shell/useGameSession.ts#L62) |
| `withGoldGoal` | 純粋 |  | `Enemy` | ファイル内 | [src/game/enemies/wakeMonster.ts:75](../src/game/enemies/wakeMonster.ts#L75) |
| `withIdentifiedKind` | 純粋 |  | `readonly ItemKind[]` | ファイル内 | [src/game/items/use.ts:14](../src/game/items/use.ts#L14) |
| `withNickname` | 純粋 |  | `readonly ItemNickname[]` | ファイル内 | [src/game/items/nicknames.ts:47](../src/game/items/nicknames.ts#L47) |

### `collect` (4)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `collectDoors` | 純粋 |  | `ReadonlySet<string>` | ファイル内 | [src/game/emoji/frame.ts:70](../src/game/emoji/frame.ts#L70) |
| `collectNotices` | 純粋 |  | `readonly GameNotice[]` | 公開 | [src/shell/screens/playing/gameNotices.ts:12](../src/shell/screens/playing/gameNotices.ts#L12) |
| `collectSpawnPool` | 純粋 |  | `Position[]` | 公開 | [src/game/floor/spawnPool.ts:86](../src/game/floor/spawnPool.ts#L86) |
| `collectTeleportTargets` | 純粋 |  | `readonly Position[]` | ファイル内 | [src/game/teleport.ts:15](../src/game/teleport.ts#L15) |

### `edit` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `editName` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/title/setupSteps.ts:55](../src/shell/screens/title/setupSteps.ts#L55) |
| `editSeed` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/title/setupSteps.ts:63](../src/shell/screens/title/setupSteps.ts#L63) |
| `editTypedText` | 純粋 |  | `string` | 公開 | [src/shell/screens/typedText.ts:27](../src/shell/screens/typedText.ts#L27) |

### `perform` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `performPlayerAction` | 純粋 |  | `void` | 内側(useGameSession) | [src/shell/useGameSession.ts:107](../src/shell/useGameSession.ts#L107) |
| `performRunEnd` | 純粋 |  | `void` | 公開 | [src/shell/screens/runEnd.ts:24](../src/shell/screens/runEnd.ts#L24) |
| `performScreenEffect` | 副作用(間接) | 呼ぶ: createNewSession, leave | `void` | 内側(useScreenEffects) | [src/shell/screens/useScreenEffects.ts:44](../src/shell/screens/useScreenEffects.ts#L44) |

### `read` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `readIsHeldKey` | 外側を書き換え | lastKeyAt | `boolean` | 内側(useGameSession) | [src/shell/useGameSession.ts:101](../src/shell/useGameSession.ts#L101) |
| `readLicenseText` | 副作用 | 外部: readFileSync | `-` | メソッド | [src/shell/platform/cliPlatform.ts:55](../src/shell/platform/cliPlatform.ts#L55) |
| `readTerminalSize` | 副作用 | 外部: stdout(外の資源) | `TerminalSize \| undefined` | ファイル内 | [src/shell/screens/terminalFit.tsx:29](../src/shell/screens/terminalFit.tsx#L29) |

### `render` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `renderPage` | 純粋 | JSXを返す | `ReactNode` | ファイル内 | [src/shell/screens/gameEnd/gameEndView.tsx:103](../src/shell/screens/gameEnd/gameEndView.tsx#L103) |
| `renderRun` | 純粋 | JSXを返す | `-` | 内側(ScreenView) | [src/shell/screens/screenView.tsx:57](../src/shell/screens/screenView.tsx#L57) |
| `renderTextPage` | 純粋 | JSXを返す | `ReactNode` | 公開 | [src/shell/screens/textPages/textPageView.tsx:41](../src/shell/screens/textPages/textPageView.tsx#L41) |

### `score` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `score` | 純粋 |  | `number` | 内側(pickWeaponToEquip) | [src/bot/items/equipmentPolicy.ts:82](../src/bot/items/equipmentPolicy.ts#L82) |
| `score` | 純粋 |  | `number` | 内側(pickArmorToEquip) | [src/bot/items/equipmentPolicy.ts:115](../src/bot/items/equipmentPolicy.ts#L115) |
| `scoreSearchSpot` | 純粋 |  | `number` | ファイル内 | [src/bot/searchSpots.ts:78](../src/bot/searchSpots.ts#L78) |

### `sum` (3)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `sumDamageDealt` | 純粋 |  | `number` | ファイル内 | [src/bot/perception/enemySightings.ts:54](../src/bot/perception/enemySightings.ts#L54) |
| `sumRingBonus` | 純粋 |  | `number` | 公開 | [src/game/items/equipment/equipmentStats.ts:57](../src/game/items/equipment/equipmentStats.ts#L57) |
| `sumWeights` | 純粋 |  | `number` | ファイル内 | [src/game/floor/spawnTable.ts:110](../src/game/floor/spawnTable.ts#L110) |

### `add` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `addStrength` | 純粋 |  | `number` | 公開 | [src/game/combat/strength.ts:71](../src/game/combat/strength.ts#L71) |
| `addToInventory` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:32](../src/game/items/inventory/inventory.ts#L32) |

### `center` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `centerInside` | 純粋 |  | `string` | ファイル内 | [src/shell/screens/gameEnd/tombstone.ts:47](../src/shell/screens/gameEnd/tombstone.ts#L47) |
| `centerPadding` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/title/titleScreen.tsx:72](../src/shell/screens/title/titleScreen.tsx#L72) |

### `check` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `checkFloorItem` | 純粋 |  | `-` | 公開 | [src/game/format/itemChecks.ts:176](../src/game/format/itemChecks.ts#L176) |
| `checkHeldItem` | 純粋 |  | `-` | 公開 | [src/game/format/itemChecks.ts:88](../src/game/format/itemChecks.ts#L88) |

### `clamp` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `clamp` | 純粋 |  | `number` | ファイル内 | [src/shell/screens/gameEnd/reveal.ts:29](../src/shell/screens/gameEnd/reveal.ts#L29) |
| `clampIndex` | 純粋 |  | `number` | 公開 | [src/shell/screens/screenTypes.ts:120](../src/shell/screens/screenTypes.ts#L120) |

### `delete` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `deleteSavedGame` | 副作用 | 外部: rmSync | `void` | 公開 | [src/shell/platform/saveFile.ts:65](../src/shell/platform/saveFile.ts#L65) |
| `deleteSave` | 副作用(間接) | 呼ぶ: deleteSavedGame | `-` | メソッド | [src/shell/platform/cliPlatform.ts:51](../src/shell/platform/cliPlatform.ts#L51) |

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

### `encode` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `encodePairKey` | 純粋 |  | `string` | 内側(drawLevelPassages) | [src/game/floor/terrain/levelPassages.ts:143](../src/game/floor/terrain/levelPassages.ts#L143) |
| `encodePointKey` | 純粋 |  | `string` | 公開 | [src/pointkey.ts:7](../src/pointkey.ts#L7) |

### `filter` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `filterScrollTargets` | 純粋 |  | `readonly HeldItem[] \| undefined` | 公開 | [src/game/inventoryKeymap.ts:30](../src/game/inventoryKeymap.ts#L30) |
| `filterThrowableItems` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/throwShortcut.ts:42](../src/game/items/throwShortcut.ts#L42) |

### `handle` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `handleInput` | 画面の状態 | setPhase | `-` | メソッド | [src/shell/inventory/inventoryInteraction.ts:43](../src/shell/inventory/inventoryInteraction.ts#L43) |
| `handleStairsChoiceKey` | 純粋 |  | `void` | 内側(useGameSession) | [src/shell/useGameSession.ts:133](../src/shell/useGameSession.ts#L133) |

### `migrate` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `migrateFormat104` | 純粋 |  | `unknown` | ファイル内 | [src/game/format/saveMigrations.ts:80](../src/game/format/saveMigrations.ts#L80) |
| `migrateSaveState` | 純粋 |  | `Result<unknown, "no-conversion">` | 公開 | [src/game/format/saveMigrations.ts:104](../src/game/format/saveMigrations.ts#L104) |

### `move` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `move` | 純粋 |  | `EnemyTurnResult` | 内側(deriveEnemyTurnResult) | [src/game/enemies/turn/enemySpeed.ts:50](../src/game/enemies/turn/enemySpeed.ts#L50) |
| `moveAction` | 純粋 |  | `Action` | ファイル内 | [src/game/keymap.ts:4](../src/game/keymap.ts#L4) |

### `normalize` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `normalizePlayerName` | 純粋 |  | `string` | 公開 | [src/shell/screens/title/setupSteps.ts:50](../src/shell/screens/title/setupSteps.ts#L50) |
| `normalizeSeed` | 純粋 |  | `number` | ファイル内 | [src/rng.ts:30](../src/rng.ts#L30) |

### `open` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `open` | 画面の状態 | setPhase | `-` | メソッド | [src/shell/inventory/inventoryInteraction.ts:41](../src/shell/inventory/inventoryInteraction.ts#L41) |
| `openThrowShortcut` | 画面の状態 | setPhase | `-` | メソッド | [src/shell/inventory/inventoryInteraction.ts:42](../src/shell/inventory/inventoryInteraction.ts#L42) |

### `pad` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `padEndToWidth` | 純粋 |  | `string` | ファイル内 | [src/shell/ranking/rankingText.ts:14](../src/shell/ranking/rankingText.ts#L14) |
| `padStartToWidth` | 純粋 |  | `string` | ファイル内 | [src/shell/ranking/rankingText.ts:17](../src/shell/ranking/rankingText.ts#L17) |

### `should` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `shouldKeepBow` | 純粋 |  | `boolean` | 公開 | [src/bot/combat/rangedPolicy.ts:110](../src/bot/combat/rangedPolicy.ts#L110) |
| `shouldRestToHeal` | 純粋 |  | `boolean` | 公開 | [src/bot/combat/combatPolicy.ts:22](../src/bot/combat/combatPolicy.ts#L22) |

### `split` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `splitTableRow` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/catalog/catalogEntries.ts:37](../src/shell/catalog/catalogEntries.ts#L37) |
| `splitTableRow` | 純粋 |  | `readonly string[]` | ファイル内 | [src/shell/catalog/catalogHtml.ts:27](../src/shell/catalog/catalogHtml.ts#L27) |

### `update` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `updateHold` | 画面の状態 | setHold | `void` | 内側(useGameSession) | [src/shell/useGameSession.ts:84](../src/shell/useGameSession.ts#L84) |
| `update` | 副作用(間接) | 呼ぶ: readTerminalSize | `void` | 内側(useTerminalSize) | [src/shell/screens/terminalFit.tsx:41](../src/shell/screens/terminalFit.tsx#L41) |

### `validate` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `validateGameState` | 純粋 |  | `Result<GameState, string>` | 公開 | [src/game/format/validateGameState.ts:189](../src/game/format/validateGameState.ts#L189) |
| `validateReplay` | 純粋 |  | `Result<Replay, string>` | 公開 | [src/game/format/validateReplay.ts:67](../src/game/format/validateReplay.ts#L67) |

### `view` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `viewFloorItem` | 純粋 |  | `FloorItemView` | 公開 | [src/game/items/itemShape.ts:106](../src/game/items/itemShape.ts#L106) |
| `viewHeldItem` | 純粋 |  | `HeldItemView` | 公開 | [src/game/items/itemShape.ts:87](../src/game/items/itemShape.ts#L87) |

### `wrap` (2)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `wrapIndented` | 純粋 |  | `PageLine[]` | ファイル内 | [src/shell/screens/textPages/catalogPages.ts:31](../src/shell/screens/textPages/catalogPages.ts#L31) |
| `wrapText` | 純粋 |  | `readonly string[]` | 公開 | [src/shell/screens/textPages/pagination.ts:55](../src/shell/screens/textPages/pagination.ts#L55) |

### `act` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `act` | 純粋 |  | `EnemyActionResult` | 内側(deriveEnemyTurnResult) | [src/game/enemies/turn/enemySpeed.ts:48](../src/game/enemies/turn/enemySpeed.ts#L48) |

### `always` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `always` | 純粋 |  | `-` | ファイル内 | [src/game/items/identification.ts:17](../src/game/items/identification.ts#L17) |

### `append` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `appendSeedNotice` | 純粋 |  | `readonly PageLine[]` | ファイル内 | [src/shell/screens/textPages/textPageView.tsx:24](../src/shell/screens/textPages/textPageView.tsx#L24) |

### `array` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `arrayOf` | 純粋 |  | `Check<readonly T[]>` | 公開 | [src/game/format/schema.ts:52](../src/game/format/schema.ts#L52) |

### `at` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `at` | 純粋 |  | `T` | 公開 | [src/indexing.ts:10](../src/indexing.ts#L10) |

### `capitalize` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `capitalize` | 純粋 |  | `string` | 公開 | [src/shell/i18n/en/gameNames.ts:153](../src/shell/i18n/en/gameNames.ts#L153) |

### `carve` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `carveMaze` | 純粋 |  | `readonly Position[]` | 公開 | [src/game/floor/terrain/levelMaze.ts:30](../src/game/floor/terrain/levelMaze.ts#L30) |

### `channel` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `channel` | 純粋 |  | `number` | 内側(mixColor) | [src/shell/screens/playing/floorArrivalMap.ts:20](../src/shell/screens/playing/floorArrivalMap.ts#L20) |

### `charged` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `charged` | 純粋 |  | `boolean` | 内側(decideEscape) | [src/bot/combat/escapePolicy.ts:164](../src/bot/combat/escapePolicy.ts#L164) |

### `chebyshev` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `chebyshevDistance` | 純粋 |  | `number` | ファイル内 | [src/bot/perception/enemySightings.ts:50](../src/bot/perception/enemySightings.ts#L50) |

### `choose` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `chooseGoal` | 純粋 |  | `BotGoal \| undefined` | 公開 | [src/bot/goals.ts:56](../src/bot/goals.ts#L56) |

### `chunk` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `chunkLines` | 純粋 |  | `readonly (readonly string[])[]` | ファイル内 | [src/shell/screens/gameEnd/salesPage.tsx:53](../src/shell/screens/gameEnd/salesPage.tsx#L53) |

### `closed` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `closedWith` | 純粋 |  | `InventoryStep` | ファイル内 | [src/shell/inventory/inventorySteps.ts:33](../src/shell/inventory/inventorySteps.ts#L33) |

### `compute` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `computePlayerVisiblePoints` | 純粋 |  | `ReadonlySet<string>` | 公開 | [src/game/vision.ts:31](../src/game/vision.ts#L31) |

### `create` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `createNewSession` | 副作用 | 外部: Date.now | `Session` | 公開 | [src/shell/session.ts:23](../src/shell/session.ts#L23) |

### `decode` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `decodePointKey` | 純粋 |  | `[number, number]` | 公開 | [src/pointkey.ts:12](../src/pointkey.ts#L12) |

### `drain` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `drainVitality` | 純粋 |  | `OnHit` | ファイル内 | [src/game/enemies/enemyAttack.ts:56](../src/game/enemies/enemyAttack.ts#L56) |

### `empty` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `emptyPayload` | 純粋 |  | `-` | 公開 | [src/game/format/itemEventPayloads.ts:24](../src/game/format/itemEventPayloads.ts#L24) |

### `err` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `err` | 純粋 |  | `Result<never, E>` | 公開 | [src/result.ts:16](../src/result.ts#L16) |

### `escape` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `escapeHtml` | 純粋 |  | `string` | ファイル内 | [src/shell/catalog/catalogHtml.ts:16](../src/shell/catalog/catalogHtml.ts#L16) |

### `grid` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `gridOf` | 純粋 |  | `Check<readonly (readonly Cell[])[]>` | 公開 | [src/game/format/schema.ts:105](../src/game/format/schema.ts#L105) |

### `group` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `groupIntoRuns` | 純粋 |  | `CellRun[]` | 公開 | [src/renderer/runs.ts:27](../src/renderer/runs.ts#L27) |

### `guarded` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `guarded` | 純粋 |  | `Check<T>` | 公開 | [src/game/format/schema.ts:14](../src/game/format/schema.ts#L14) |

### `held` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `held` | 純粋 |  | `ItemUseDecision \| undefined` | 内側(decideKnownItemUse) | [src/bot/items/itemUsePolicy.ts:53](../src/bot/items/itemUsePolicy.ts#L53) |

### `hit` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `hitShare` | 純粋 |  | `number` | 内側(calculateEnemyDamagePerTurn) | [src/bot/combat/fightOdds.ts:59](../src/bot/combat/fightOdds.ts#L59) |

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
| `itemRow` | 純粋 |  | `GlossaryRow` | ファイル内 | [src/shell/i18n/glossary.ts:76](../src/shell/i18n/glossary.ts#L76) |

### `join` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `join` | 純粋 |  | `void` | 内側(drawLevelPassages) | [src/game/floor/terrain/levelPassages.ts:159](../src/game/floor/terrain/levelPassages.ts#L159) |

### `jump` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `jumpCatalogSection` | 純粋 |  | `number \| undefined` | ファイル内 | [src/shell/screens/textPages/textPageSteps.ts:35](../src/shell/screens/textPages/textPageSteps.ts#L35) |

### `keep` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `keep` | 純粋 |  | `void` | 内側(deriveEnemyTurnState) | [src/game/enemies/enemies.ts:63](../src/game/enemies/enemies.ts#L63) |

### `kind` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `kindOf` | 純粋 |  | `Check<Kind>` | ファイル内 | [src/game/format/itemChecks.ts:31](../src/game/format/itemChecks.ts#L31) |

### `leave` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `leave` | 副作用 | 外部: waitUntilRenderFlush(フックから), exit(フックから) | `void` | 内側(useScreenEffects) | [src/shell/screens/useScreenEffects.ts:35](../src/shell/screens/useScreenEffects.ts#L35) |

### `literal` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `literal` | 純粋 |  | `Check<Expected>` | 公開 | [src/game/format/schema.ts:100](../src/game/format/schema.ts#L100) |

### `may` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `mayHaveCharges` | 純粋 |  | `boolean` | 公開 | [src/bot/perception/itemKnowledge.ts:52](../src/bot/perception/itemKnowledge.ts#L52) |

### `merge` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `mergeHeldRuns` | 外側を書き換え | merged | `readonly unknown[]` | ファイル内 | [src/game/format/saveMigrations.ts:49](../src/game/format/saveMigrations.ts#L49) |

### `mix` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `mixColor` | 純粋 |  | `string` | 公開 | [src/shell/screens/playing/floorArrivalMap.ts:19](../src/shell/screens/playing/floorArrivalMap.ts#L19) |

### `never` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `never` | 純粋 |  | `-` | ファイル内 | [src/game/items/identification.ts:18](../src/game/items/identification.ts#L18) |

### `object` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `objectOf` | 純粋 |  | `Check<T>` | 公開 | [src/game/format/schema.ts:77](../src/game/format/schema.ts#L77) |

### `ok` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `ok` | 純粋 |  | `Result<T, never>` | 公開 | [src/result.ts:12](../src/result.ts#L12) |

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
| `paginateBlocks` | 純粋 |  | `readonly (readonly Line[])[]` | 公開 | [src/shell/screens/textPages/pagination.ts:86](../src/shell/screens/textPages/pagination.ts#L86) |

### `picked` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `pickedUp` | 純粋 |  | `-` | メソッド | [src/game/format/itemChecks.ts:161](../src/game/format/itemChecks.ts#L161) |

### `put` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `putPassage` | 純粋 |  | `void` | 内側(carveMaze) | [src/game/floor/terrain/levelMaze.ts:37](../src/game/floor/terrain/levelMaze.ts#L37) |

### `rank` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `rank` | 純粋 |  | `number` | 内側(pickRingToEquip) | [src/bot/items/equipmentPolicy.ts:145](../src/bot/items/equipmentPolicy.ts#L145) |

### `refine` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `refine` | 純粋 |  | `Check<T>` | 公開 | [src/game/format/schema.ts:33](../src/game/format/schema.ts#L33) |

### `remember` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `remember` | 純粋 |  | `void` | 内側(deriveLoot) | [src/bot/perception/knowledge.ts:54](../src/bot/perception/knowledge.ts#L54) |

### `replace` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `replaceHeldItem` | 純粋 |  | `readonly HeldItem[]` | 公開 | [src/game/items/inventory/inventory.ts:48](../src/game/items/inventory/inventory.ts#L48) |

### `scramble` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `scrambleSeed` | 純粋 |  | `number` | ファイル内 | [src/rng.ts:33](../src/rng.ts#L33) |

### `sensed` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `sensedItems` | 純粋 |  | `-` | ファイル内 | [src/game/format/validateGameState.ts:78](../src/game/format/validateGameState.ts#L78) |

### `set` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `setSession` | 副作用(間接) | 呼ぶ: update | `void` | 内側(useGameSession) | [src/shell/useGameSession.ts:95](../src/shell/useGameSession.ts#L95) |

### `show` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `showRunEnded` | 画面の状態 | setScreen | `-` | メソッド | [src/shell/screens/app.tsx:61](../src/shell/screens/app.tsx#L61) |

### `skip` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `skip` | 画面の状態 | setStart | `-` | メソッド | [src/shell/screens/useAnimationClock.ts:53](../src/shell/screens/useAnimationClock.ts#L53) |

### `steal` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `stealAndFlee` | 純粋 |  | `-` | ファイル内 | [src/game/enemies/turn/adjacentAction.ts:29](../src/game/enemies/turn/adjacentAction.ts#L29) |

### `step` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `stepUniform` | 純粋 |  | `UniformStep` | 公開 | [src/rng.ts:49](../src/rng.ts#L49) |

### `throw` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `throwAt` | 純粋 |  | `RangedDecision` | ファイル内 | [src/bot/combat/rangedPolicy.ts:97](../src/bot/combat/rangedPolicy.ts#L97) |

### `toggle` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `toggleSlowedTurn` | 純粋 |  | `EnemySpeed` | ファイル内 | [src/game/enemies/turn/enemySpeed.ts:15](../src/game/enemies/turn/enemySpeed.ts#L15) |

### `trace` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `traceFlightStop` | 純粋 |  | `FlightStop` | 公開 | [src/game/items/throw.ts:31](../src/game/items/throw.ts#L31) |

### `unknown` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `unknown` | 純粋 |  | `-` | 内側(decideIdentifyByUse) | [src/bot/items/itemUsePolicy.ts:157](../src/bot/items/itemUsePolicy.ts#L157) |

### `usable` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `usable` | 純粋 |  | `boolean` | 内側(chooseGoal) | [src/bot/goals.ts:61](../src/bot/goals.ts#L61) |

### `wield` (1)

| 名前 | 判定 | 根拠 | 戻り値 | 範囲 | 場所 |
|---|---|---|---|---|---|
| `wield` | 純粋 |  | `RangedDecision` | ファイル内 | [src/bot/combat/rangedPolicy.ts:101](../src/bot/combat/rangedPolicy.ts#L101) |
