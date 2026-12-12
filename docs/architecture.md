# emoji-rogue アーキテクチャガイド

コードベースを初めて読む人(未来の自分を含む)向けの案内。**製品として何を作るか**は `docs/design.md`、**進行中のゲーム実装タスク(やること・判断待ち)**は `docs/tasks/game.md`、**経緯・判断の記録と条件付きの保留**は `docs/tasks/game-notes.md`、**完了マイルストーンの履歴**は `docs/tasks/game-history.md`、**近代化改修の完了済み履歴**は `docs/tasks/modernization.md`、**絵文字選定の技術基準**は `docs/emoji-policy.md`、**現在の絵文字割り当て・却下候補の台帳**は `docs/emoji-registry.md`、**オリジナルRogue 5.4の仕様書き起こし**は `docs/rogue-5.4-spec.md` を参照。このファイルは「今のコードがどういう構造で、どこから読めばいいか」だけを扱う。

## 一言でいうと

rot.js(2012年発のローグライクライブラリ)のフォークとして始まり(最後まで残っていた乱数などの土台も2026-12-05に書き直すか消し、rot.jsのコードは残っていない。謝辞は`license.txt`)、乱数などの小さな土台(`src/` 直下、**クラスなしの関数型スタイル + 最新TypeScript**に書き換え済み)の上に、**純粋リデューサ方式のゲーム層**(`src/game/`)と**Ink製絵文字レンダラー**(`src/renderer/`)を載せた、一通り遊べるCLIローグライク。シェル(`src/main.tsx`)がキー入力を `Action` に変換して `deriveNextTurnState` に流し、返ってきた `GameState` を描画する — ゲームロジックはすべて純粋関数の世界に閉じている。

ゲームのルールは本家Rogue 5.4の移植なので、rot.jsのマップ生成器・FOV・A*/Dijkstra・スケジューラ等はゲームから使われなくなり、2026-12-02に削除した(`docs/review-2026-12-02.md`の1章③)。近代化したrot.js全体は`modernization`ブランチに残っている。

## 3層構造と読み順

| 層 | 場所 | 役割 |
|---|---|---|
| 土台 | `src/` 直下 | 乱数・Result型・座標キー・添字。ゲームを知らない |
| ゲーム層(純粋核) | `src/game/` | `deriveNextTurnState(state, action): GameState` のリデューサと、その状態・生成・検証。I/Oなし |
| シェル層(命令的殻) | `src/shell/`(+エントリポイント `src/main.tsx` のみルート直下) | 入力読み取り・文言化・描画chrome・ファイルI/O。ここだけが効果を持つ |

**土台を読むなら**: ①`src/rng.ts`(純粋な状態遷移 `stepUniform(state) => {value, state}` が全ての土台。グローバルシングルトンは存在しない — 乱数が必要な関数は全て `rng` を明示引数で受け取る) ②`src/result.ts`(10行のResult型。チェーンAPIなし、早期return一択)。

**ゲーム層を読むなら**: ①`src/game/state.ts`(`GameState`と`Action`の型定義 = ゲームの全語彙。関数値を含まない完全シリアライズ可能なデータ) ②`src/game/nextTurnState.ts`(リデューサ本体。move/wait/use-item/drop-item/save/quitの6アクション) ③`src/game/events.ts`(`GameEvent` = ゲーム内の出来事の判別可能union。核は文字列を作らず、文言化はシェルの `src/shell/i18n/ja/eventMessages.ts` に集約 — i18n規律)。

## 全体データフロー

```
キー入力 (useInput)                        src/main.tsx
 └→ toAction / 持ち物の欄はtoInventoryStep  src/game/keymap.ts, src/shell/inventory/inventorySteps.ts
     └→ deriveNextTurnState(state, action)         src/game/nextTurnState.ts
         ├→ deriveMoveOutcome → 攻撃/階段/拾得/罠    combat/combat.ts, floor/, items/inventory/pickups.ts, traps/trapTrigger.ts
         ├→ deriveUseItemState(網羅switch)          items/use.ts → 各カテゴリモジュール
         ├→ deriveEnemyTurnState(敵の1ターン)       enemies/enemies.ts → enemies/turn/action.ts
         └→ deriveTurnEndTicksState(状態異常等)     turnEnd/hunger.ts, turnEnd/statusCountdowns.ts, ...
             └→ buildFrameGrid(state)      src/game/emoji/frame.ts + glyphs.ts
                 └→ <GameScreen>           src/renderer/ (Inkが端末に描画)
```

新しいフロアは `floor/layout.ts`(本家5.4の部屋割りと通路〈`floor/terrain/`〉 + 部屋ごとの金貨と敵`floor/rooms.ts` + `floor/items.ts` のスポーンテーブル)が生成し、`floor/transitions.ts` の `deriveDescentState`/`deriveAscentState` が遷移させる。**rngは常に `GameState.rng` 経由で消費される**ので、セーブ・リプレイ・シード共有が構造的に成立する。

## ディレクトリマップ(ゲーム層)

| 場所 | 中身 |
|---|---|
| `state.ts` / `events.ts` / `balance.ts` | 型定義(GameState/Action) / イベントunion+kindカタログ(値配列が正、型は導出) / 全調整ノブ |
| `nextTurnState.ts` | リデューサ本体。`traps/`(罠)・`teleport.ts`(ランダム転移)が脇を固める |
| `traps/` | 踏んだ罠の処理。`trapTrigger.ts`(踏んだときの当たり・ダメージ・死亡)と`trapEffects.ts`(種類ごとの後の効果の表)。罠の配置は`floor/traps.ts`(2026-12-04本人裁可。`src/game/`が上限で一杯のときに表を分けるため) |
| `items/` | アイテムドメイン: `itemShape.ts`が種類を「武器・防具・2種の指輪・杖・それ以外」の形に振り分ける唯一の場所(床と持ち物の行き来やセーブの読み直しは、杖や指輪の種類を並べ直さずに形でswitchする)。`use.ts`のdefaultなし網羅switch(**kind追加時のハンドラ書き忘れはコンパイルエラー**)が`equipment/`・`potions/`・`scrolls/`・`wands/`・`rings/`(種別ごとのフォルダ、同日分割)と`food.ts`へ分配。`equipment/`は武器・防具の着脱と数値、装備に効く巻物(2026-11-21本人裁可で分割)。`inventory/`は持ち物の出し入れ(`inventory.ts`・拾得`pickups.ts`・`drop.ts`・拾った物を持ち物にする`heldItemFactory.ts`。同日分割) |
| `items/throw.ts` | 武器を投げる(`throw-item`アクション、外れた武器の落下は`items/missileLanding.ts`)。視界内の最も近い敵への自動照準、命中判定。命中・ダメージの式は`combat/`から使う |
| `items/startingInventory.ts` | 新規開始時の持ち物(本家の初期装備)。同じく`items/`に、未鑑定の見た目`appearances.ts`・使うと正体が分かるか`identification.ts`・勝ったときの売値`itemWorth.ts`(2026-12-02の構造監査で`src/game/`直下から移した)、プレイヤーが未鑑定の種類に付けた呼び名(本家の`c`の`oi_guess`)と、`D`の発見の一覧に並べる種類`nicknames.ts` |
| `combat/` | 戦闘の解決と、その数値の式(2026-11-21の構造監査で`src/game/`直下と`items/`から集約)。`combat.ts`(プレイヤー側の攻撃解決、共通コア`deriveEnemyHitState`)・`hitChance.ts`(プレイヤー・投擲・矢の罠・敵の命中率)・`damage.ts`(`rollToHit`/`rollDamageDice`)・`strength.ts`(力と、その命中・ダメージ補正、毒による低下)・`experience.ts`(経験値とレベルアップ) |
| `enemies/` | 敵の1ターン。`enemies.ts`(全敵を回すループ。アイテムを拾う・炎の当たりはループの後)・`wakeMonster.ts`(本家の`wake_monster()`: 部屋に入ったとき・隣にいるときの目覚め)・`enemyAttack.ts`(攻撃ダイスごとの命中とダメージ、種類ごとの命中時の効果)・`enemyPack.ts`(持ち物・床のアイテムへ向かう`find_dest()`)・`deathDrops.ts`(倒された敵が落とす持ち物と盗賊の金貨。置き場所は本家の`fallpos()`)・`hallucination.ts`(幻覚中に見える偽の怪物。地図と文言の名前で共有)・`enemyStats.ts`(本家5.4の`monsters[]`表)。`turn/`は1体の行動の決め方(2026-11-21本人裁可で分割): `action.ts`(1行動。混乱・でたらめな動き・アイテムへ向かう・ドラゴンの炎・隣なら`adjacentAction.ts`、離れていれば`enemyMovement.ts`の本家どおりの`chase()`)・`enemySpeed.ts`(加速・鈍足・飛ぶ敵の1ターンの行動回数)・`enemyFlight.ts`・`enemyTurnTypes.ts`(手番を通して受け渡す途中経過などの型。2026-12-05本人裁可で`action.ts`から分割)。`abilities/`は種類ごとの特殊能力(同日分割): 盗んで逃げる`enemyFlee.ts`・ハエトリソウの拘束`flytrapHold.ts`・凍結`iceMonsterFreeze.ts`・メデューサの視線`medusaGaze.ts`・吸収`vitalityDrain.ts`・ドラゴンの炎`dragonFlame.ts`(吐くかどうか)と`dragonFlameFlight.ts`(飛ぶ炎の跳ね返りと当たり。2026-12-05本人裁可で分割)。出現(階に応じた種類の窓)は`floor/enemies.ts`、部屋ごとの抽選は`floor/rooms.ts`、グリフは`enemyGlyphs.ts`で別物 |
| `emoji/` | 画面に並べる絵文字の格子を状態から組み立てる一式(2026-12-02の構造監査で`src/game/`直下からまとめた。フォルダ名は本人裁可): 1画面分の格子`frame.ts`(見えている所・覚えている所・扉)、地形・アイテム・状態チップの絵文字`glyphs.ts`、敵1体の見た目(擬態・幻覚)`enemyCells.ts`、下の`enemyGlyphs.ts` |
| `emoji/enemyGlyphs.ts` | 敵26種のグリフ+選定理由コメント(`emoji/glyphs.ts`から分離——26種分のコメントで200行超過のため) |
| `floor/` | フロア遷移`transitions.ts`とフロア生成: `terrain/`(地形=床と壁の格子を作る一式。2026-12-02本人裁可で分割: 部屋割り`levelRooms.ts`・迷路の部屋`levelMaze.ts`・通路`levelPassages.ts`・組み立て`levelTerrain.ts`・部屋の形`roomShape.ts`・隠し扉と隠し通路`hiddenTiles.ts`。本家の`do_rooms()`/`do_maze()`/`do_passages()`)・`layout.ts`(組み立て)・`rooms.ts`(部屋ごとの金貨と敵。本家の`do_rooms()`)・`enemies.ts`(敵の種類と生成)/`items.ts`(アイテムと罠の配置)+`spawnTable.ts`(スポーンテーブル — **配列順=rng消費順**。並び替えは全シードを変える)・`spawnPool.ts`(抽選プール) |
| `turnEnd/` | ターン終了時に毎回自動で進む処理。`hunger.ts`(空腹)・`regeneration.ts`(自然回復と再生の指輪)・`wanderer.ts`(徘徊モンスターの追加出現)と、「残りターンを1減らし0で解除イベント」だけの状態異常6種(混乱・浮遊・盲目・麻痺・索敵・幻覚)をフィールド表で回す`statusCountdowns.ts`。全て`deriveTurnEndTicksState`から呼ばれる |
| `format/` | セーブ・リプレイの**純粋な**形式化とパース+検証(`SAVE_FORMAT_VERSION`/`REPLAY_FORMAT_VERSION`、`validateGameState`/`validateReplay`、リプレイ再構築`replay.ts`)。セーブはその冒険のここまでのリプレイも持ち運ぶ(`SavedRun`。「つづきから」でも記録が続く)。1.0.0からセーブは版をまたいで読める約束で、`fixtures/`の形式ごとの実際のセーブを`saveFormat.test.ts`が読んで守る(作るのは`scripts/create-save-fixture.ts`)。リプレイは記録した版(`appVersion.ts`の`APP_VERSION`)でだけ読む。形式の番号はリリース(`main`へのマージ)ごとに多くても1つしか上げず、まだリリースしていない形式はその場で直す(`scripts/check-format-versions.ts`が止める)。ファイルI/Oはシェル側。セーブの検証は`schema.ts`の小さな組み合わせ関数で書く: `validateGameState.ts`の`GAME_STATE`が`GameState`の全フィールドを1回ずつ並べ(**フィールドを足して検証を書き忘れるとコンパイルエラー**)、アイテムは`itemChecks.ts`、イベントは`eventPayloads.ts`/`itemEventPayloads.ts`、フィールド間の整合(床の上か・上限以下か)は`crossFieldChecks.ts`。前の形式のセーブを今の形式へ直す変換は`saveMigrations.ts`(形式105から。`parseSaveFileContent`が検証の前に通す) |
| `vision.ts` / `emoji/frame.ts` / `emoji/glyphs.ts` | 本家どおりの見え方の導出(明るい部屋は部屋全体、暗い部屋と通路は周囲1マス。可視集合は保存せず毎回導出、既踏破のみ状態。暗い部屋は出ると床の記憶が消える) / フレーム構築 / 絵文字辞書 |
| `keymap.ts` / `inventoryKeymap.ts` / `score.ts` / `initialState.ts` / `columns.ts` | キー変換 / スコア / 初期状態(`INITIAL_RUN_STATE`に集約) / グリッド生成 |
| `index.ts` | ゲーム層の公開APIバレル(`scripts/`のBOT・リプレイ確認・カタログ生成向け) |

シェル層 `src/shell/`: `inventory/`(持ち物の欄。2026-12-06本人裁可で分割: 描画`inventoryOverlay.tsx`(行の文言は`i18n/ja/inventoryText.ts`。杖・投げる方向を選ぶ段は欄を描かず、`gameView.tsx`が地図を出したまま、品物と問いの1行`formatDirectionPrompt`をお知らせの先頭に出す)。カーソルで選ぶ: 段ごとの状態`inventoryPhase.ts`、キー1つで次の段へ移る純粋関数`inventorySteps.ts`(呼び名を打ち込む段は`inventoryNaming.ts`、列に並んだ行のカーソルの動きは`rowCursor.ts`)、それをReactの状態に持つ`inventoryInteraction.ts`。動詞の一覧はゲーム層の`inventoryKeymap.ts`。行の部品(カーソル行・品物の名前・2列の一覧)は`heldItemRows.tsx`。地図の`t`(登録した武器をすぐ投げる、無ければ投げられる物の一覧から選んで登録する)の段は`throwShortcutSteps.ts`で、登録そのものはゲーム層の`items/throwShortcut.ts`と`register-throw-shortcut`/`clear-throw-shortcut`アクション(ターンを使わない)) / `i18n/`(文言。日本語`ja/`・英語`en/`・中国語の簡体字`zh-hans/`と繁体字`zh-hant/`。繁体字は簡体字から`scripts/convert-zh-hant.ts`(`npm run i18n:zh-hant`)で作るので、直すのは簡体字の側。固有名詞の4言語の対訳表`docs/glossary.md`は、各言語の名前の表から`i18n/glossary.ts`が作る(`npm run docs:glossary`。英語の出どころと、AIの案か本人の決定かを行ごとに書く)。言語はタイトルの「言語(Language)」(`screens/title/languageScreen.tsx`・`languageSteps.ts`)で選べて、`Platform`の`loadLanguage`/`saveLanguage`で覚える(CLIは`--lang=`、前回選んだ言語(`i18n/languageFile.ts`、`~/.emoji-rogue/language.txt`)、ロケールの順。ブラウザ版はlocalStorage、`navigator.language`の順)。選んでいる言語と、その言語の`Wording`・文章の画面のページを持つのは`i18n/useLanguage.ts`。`wording.ts`が1つの言語の文言を束ねた`Wording`を作り、`App`が選んだ言語の束をプロパティと引数で各画面へ渡す。画面は言語のファイルを直にimportしない。束の型は日本語の束から作るので、言語を足すときは`ja/`と同じファイル・同じexportのフォルダを`i18n/`の下に並べれば、足りないものは型で分かる) `i18n/ja/`(日本語): `eventMessages.ts`(`formatEvent`本体。持ち物を使う系の文言は`itemEventMessages.ts`、ダンジョンの出来事は`dungeonEventMessages.ts`。どのイベントがどちらに回るかは言語によらず`i18n/eventGroups.ts`)+`messages.ts`(スコアの短い文言)+`gameNames.ts`(イベント→日本語)+`appearanceNames.ts`(未鑑定の見た目の名前)、`systemMessages.ts`(ですます調のシステム通知 — ログとは別物)、画面の文言`titleText.ts`(タイトル・冒険の準備・端末が小さいとき)・`statusText.ts`(ステータスバー)・`inventoryText.ts`(持ち物の行と動詞。語順も言語で変わるので、行を組み立てる関数ごと言語の側に置く)・`textPageText.ts`(文章の画面の見出しと操作方法の本文)・`gameEndText.ts`(冒険の終わり方・墓石・生還・ランキングの文言)。画面のファイルには文言を直に書かない / `platform/`(外とのやり取り。2026-12-11本人裁可で`shell/`直下と`screens/`から集めた: `App`が受け取る効果の行き先の型`Platform`(`platform.ts`)、そのCLI版`cliPlatform.ts`、セーブとリプレイのファイルI/O`saveFile.ts`・`replayFile.ts`、起動の引数`cliArgs.ts`) / `session.ts`(新しい冒険・再開・1手ごとのリプレイ記録) / `dash.ts`(走る: Shift+方向で、止まるまで1歩ずつの`move`を続けて指す。止まり方は本家の`do_run()`と`look()`の`door_stop`) / `ranking/`(ランキング: 記録の型と上位10件への差し込み`ranking.ts`、保存形式`rankingFormat.ts`、CLIのファイル(前回の名前も)`rankingFile.ts`、列をそろえた行`rankingText.ts`、画面`rankingScreen.tsx`、アプリでの保持`useRanking.ts`) / `catalog/`(図鑑の文書を組み立てる一式。言語によらない数値と表の並びだけを持つ: 組み立て`catalog.ts`・武器と防具の節`equipmentSection.ts`・出現の情報`catalogData.ts`・1つの言語が渡す文言の型`CatalogText`とアイテムの分類`catalogText.ts`。同じ文書をゲーム内の図鑑用に項目へ分け直す`catalogEntries.ts`、Webのページ`catalogHtml.ts`。文言は言語ごとに`i18n/<言語>/catalog/`(2026-12-09本人裁可): 見出し・段落・列名`catalogText.ts`、敵の習性`enemyCatalog.ts`、アイテムの効果`itemCatalog.ts`・`potionCatalog.ts`・`ringCatalog.ts`・`wandCatalog.ts`、罠`trapCatalog.ts`。`docs/catalog.md`と`web/catalog.html`は日本語のまま) / `screens/`(端末アプリ本体`app.tsx`(冒険・画面・効果をつないで描く。キーをどこへ渡すか(演出を飛ばす・階段の選択肢・持ち物・画面の移り変わり・行動)は`useAppInput.ts`。冒険を始める・再開する・やめる・アプリを出る・言語を選ぶといった効果の実行は`useScreenEffects.ts`。冒険が止まったときのセーブ・ランキング・リプレイは`runEnd.ts`(止めたキーの処理の中で、`useGameSession.ts`の`onRunEnd`から呼ぶ。`useEffect`で状態を見張らない)。セーブ・ランキング・前回の名前の置き場所・端末の種類・シード・やめたときの行き先は`Platform`(`platform/platform.ts`)として受け取り、CLIとブラウザで違うのはここだけ)。タイトルと冒険の準備(名前とシード)は`title/`(2026-12-09本人裁可で分割: タイトル`titleScreen.tsx`・キーでの移り変わり`titleSteps.ts`・ロゴ`titleLogo.ts`、冒険の準備`setupScreen.tsx`・`setupSteps.ts`、言語を選ぶ画面`languageScreen.tsx`・`languageSteps.ts`)。冒険中の画面は`playing/`(2026-12-11本人裁可で`shell/`直下と`screens/`から集めた: 地図・ステータスバー・ログ・お知らせを組む`runView.tsx`、ゲーム中の描画`gameView.tsx`(ログの下に出すお知らせの選び方は`gameNotices.ts`)、ステータスバー`statusBar.tsx`(HPの数字とバーは`hpGauge.tsx`、減った分を一瞬赤く残すのは`hpTrail.ts`)、地図の下のログ3行`logLines.tsx`(今のターンの行が下から流れ込み、前の行は暗くなる)、`M`で地図の場所に出す直近20件のログ`eventLogOverlay.tsx`、`D`で地図の場所に出す発見の一覧`discoveriesOverlay.tsx`、階に着いたときの演出(枠に入った階の名前が現れて消え、地図が影から浮かんで左上から右下へ出る): 時間の流れと飾りの絵文字の選び方`floorArrival.ts`・地図の現し方`floorArrivalMap.ts`・描画と、いつ演じるか`floorArrivalView.tsx`(演出中のキーは演出を飛ばすだけで行動にしない。`App`が持つ))。冒険の終わりの画面(墓石・やめたとき・生還`victoryPage.tsx`と売値の一覧`salesPage.tsx`)は`gameEnd/`(各ページと終わった直後のランキングは、文字が左上から右下へ1字ずつ現れる: どの字をいつ出すか`reveal.ts`、どの画面で何秒か`gameEndSteps.ts`、進み具合`useReveal.ts`。時計は階に着いたときの演出と共通の`screens/useAnimationClock.ts`。演出中のキーは演出を飛ばすだけでページを送らない。絵文字は最初から出す)と、直前のリプレイを見る画面(タイトルの「リプレイ」。再生の中身`replayPlayback.ts`・時計とキー`useReplayPlayback.ts`・描画`replayView.tsx`)は`replay/`と、CLIの画面: タイトル(ロゴの字形と絵文字は`titleLogo.ts`、積み上がるアニメーションの時計は`titleScreen.tsx`の中だけに持つ)・冒険の準備・操作方法・図鑑(まず種類を選ぶ表紙を出し、ページでEscを押すと表紙に戻る)・ライセンス(license.txtの本文は`Platform`が読んで渡す)・終了の確認・ログを見返す画面・発見の一覧。1行の文字入力の編集(冒険の準備の名前と持ち物の呼び名)は`typedText.ts`。どの画面かとキーでの移り変わりは純粋関数`screen.ts`・`title/titleSteps.ts`(文章の画面のページ送りは`textPages/textPageSteps.ts`)で、GameStateには入れない。文章の画面(操作方法・図鑑・ライセンス)のページ作りと枠は`textPages/`(折り返しとページ分けは`pagination.ts`、画面ごとのページは`manualPages.ts`・`catalogPages.ts`・`licensePages.ts`、まとめて作るのは`textPages.ts`、キーでのページ送りは`textPageSteps.ts`、枠と図鑑の表紙の描画は`textPage.tsx`)、画面の振り分けは`screenView.tsx`、端末が地図を映すのに足りるかの確認は`terminalFit.tsx`)。エントリポイント`src/main.tsx`(ファイルに書く`Platform`を`platform/cliPlatform.ts`で組み立てて`App`を描くだけ)はビルド設定の都合でルート直下。

ブラウザ版 `web/`: 同じInkの`App`を、ページの中の端末(xterm.js)で動かすラッパー。`main.tsx`(入口)・`browserTerminal.ts`(xterm.jsと、Inkが読み書きするstdin/stdoutの代わり。160×32固定で、窓の幅と高さに収まるようにフォントを縮める)・`inkWidths.ts`(端末の文字幅をInkと同じ`string-width`で数えさせる。ずれるとInkが行を折り返して画面が崩れる)・`browserPlatform.ts`(`localStorage`に書く`Platform`。幅がInkと揃うので端末の種類は`standard`)・`shims/`(InkがさわるNodeのモジュールのブラウザ用の代わり。`vite.config.ts`の別名で差し替える)。`npm run build`がViteで`demo/`(gitに入れない)へ書き出し、Cloudflare Pagesが`/demo/`で配信する。**画面や操作をブラウザ版だけに足さない**(2026-12-02本人方針「ただのラッパーであるべき」)。

BOT層 `src/bot/`: 自動でプレイするBOT(方策は純関数。ドライバは`scripts/run-bot.ts`でJSONLログを`~/.emoji-rogue/bot-logs/`へ出す。出荷するゲームの一部ではない)。2026-12-12から、人間のプレイヤーに見えるものだけで遊ぶ(本人の決定: ゲームの仕様は知っていてよいが、未鑑定アイテムの正体などの隠れた情報は使わない)。見たものは`perception/`の`knowledge.ts`(地図・アイテム・階段・探した回数)と`enemySightings.ts`(敵の見た目・起きているか・ログに出たダメージからのHPの見積もり)に記憶し、持ち物について知っていること(識別済みの種類・身に着けて分かった呪い・杖の残り回数)は同じフォルダの`itemKnowledge.ts`が答える。方策はこの記憶を通してしか状態を読まない。目的地は直下の`goals.ts`(1〜2階は探索しきり、3階からは階段を見つけ次第降りる)、地図のどこを当たればまだ見つかるか(未踏の境界・隠し扉を探す場所)は`searchSpots.ts`、1ターンの判断の順番は`policy.ts`。`combat/`は危ない戦いの見積もり(`fightOdds.ts`)・逃げ方(`escapePolicy.ts`)・近接(`combatPolicy.ts`)・弓矢と投擲(`rangedPolicy.ts`)、`items/`は道具の使い方と装備(フォルダ分けは2026-12-12に本人が決めた)。

土台: `src/rng.ts`(Alea。シード・セーブ・リプレイが乱数の出方に乗っているので、計算は1つも変えない。本家の`rnd(100) < x`にあたる判定は、状態を受け渡す`rollIsWithinPercent`か、ストリームから引く`drawIsWithinPercent`で書く) `src/result.ts` `src/indexing.ts` `src/pointkey.ts`。rot.jsから来たものは2026-12-05にすべて書き直すか消した: 乱数はゲームが使う、引く(`drawInt`)と状態に戻す(`toState`)だけにし、状態から引き続ける`toRng(state)`で作る(書き直す前と315シードで1バイトも違わないことを確認)、部屋の扉は扉の一覧を返す`game/floor/terrain/roomShape.ts`の`buildRoomDoors`にし、BOTの近傍の列挙`bot/neighbors.ts`は消して経路探索(`bot/pathfinding.ts`)に方向の表を直接置いた(2026-12-12から、プレイヤーと同じ8方向)。

## 地形データの形

地形は**列優先 `terrain[x][y]`**(0 = 床、1 = 壁)。rot.jsの生成器の`CreateCallback = (x, y, contents) => void`の形を受け継いでいる。描画(`game/emoji/frame.ts`の`buildFrameGrid`)で行優先に変換する。フロアの生成は本家の`do_rooms()`/`do_passages()`の移植(`game/floor/levelRooms.ts`・`levelTerrain.ts`)。

## レンダラーの設計判断(重要)

`docs/design.md` の核心制約「**絵文字の実行時幅計測を信用しない**」をInk採用と両立させるためのハイブリッド:

- セル単位の `<Box>` は使わない(Inkの過去の絵文字幅バグ ink#733 の震源地。修正済みだが防御的に避ける)
- 代わりに `groupIntoRuns()` で同色連続セルを文字列に事前結合し、1行 = `<Box flexDirection="row">` 内の少数の `<Text>` として描画
- 1論理セル=1絵文字=2カラムは設計判断の明文化であって、実測はしない(`renderer/cell.ts`)
- **端末ごとの幅の表**(`terminalProfile.ts`): VS Codeの内蔵ターミナル(xterm.js)は幅の表がUnicode 12.1までなので、13.0以降の絵文字を1カラムと数える。`main.tsx`が起動時に`TERM_PROGRAM`から`TerminalProfile`を決め、`groupIntoRuns`がその絵文字の後ろに空白を1つ足す。これも実測ではなく、端末ごとの既知の挙動の決め打ち(`docs/emoji-policy.md`の2026-11-20のADR)
- 周辺UI(ステータスバー等)は普通にInkのBox/Borderを使ってよい。**chrome内の絵文字はタイルと同じ安定基準**を満たすものだけ許可(マイルストーン68で「chrome絵文字全面禁止」から改訂。💰が先例、現在は🍖💪🦺も使用)
- 差分描画はInkのreconcilerに全部任せる(自前ANSIバッファは書かない)

絵文字を選ぶときの安定基準(単一コードポイント・バリエーションセレクタ不要・EAW Wide・非最近追加、の4点)とその技術的根拠は `docs/emoji-policy.md` にまとめてある。バリエーションセレクタ付き絵文字(⚠️等)での幅崩れ回帰テストは `GameScreen.test.tsx`。

## コーディング規約の要点(詳細は `.claude/rules/`)

- **クラス禁止**。内部状態が必要なら「ファクトリ関数+クロージャ」
- **Result vs throw**: 「正常系の失敗」はResult、型が正しければ到達不能な箇所はthrow(`throw new Error("unreachable: ...")`)
- **unionの分岐はlookupテーブルか網羅switch**(`balance.ts`の`ENEMY_MAX_HP`イディオム / `items/use.ts`のdefaultなしswitch)。3分岐超のif連鎖は禁止
- **union要素名は文脈なしで自己記述的に**(`"teleport-scroll"`。カテゴリ1号が汎用名を占拠しない)
- **`noUncheckedIndexedAccess` 対応**: 範囲内が証明済みの添字アクセスは `src/indexing.ts` の `at()`(素の `!` や `as` は使わない)
- **座標キー**: `src/pointkey.ts` の `encodePointKey/decodePointKey`(`"x,y"`形式)。直書き禁止
- **構造lint(正当化ベース)**: `scripts/check-structure.ts` が`npm run lint`で、ファイル200行(目安150)とフォルダ15ファイル(目安10、非テスト)を強制。hint→error→justifiedの3段で、超過の容認は**人間裁可の正当化**(ファイル=先頭の`file-size-exception:`コメント、フォルダ=`scripts/structure-exceptions.json`)のみ。フォルダ分割=ドメインモデリングはAIが提案し人間が命名を裁可する(`.claude/rules/file-structure.md`)
- **構造lintの逆方向(監査hint)**: 上記2チェックは肥大化→分割の一方向にしか反応しない。軸の切り直し・過剰分割の集約はサイズでは検出できないため、`scripts/structure-audit-state.json`の最終監査コミットからの差分規模(ファイル数/行数)に応じてhintのみを出す第3チェックがある(常にhint止まり、errorには昇格しない)。hint発火時や依頼時は`structure-audit`スキルで人間主導のレビューを行う(`.claude/rules/file-structure.md`「The reverse direction」節)
- テストはソースと同居(`foo.ts` → `foo.test.ts`)。関数を持つソースにテストが無いと`scripts/check-tests.ts`(`npm run lint`)が止める(2026-12-04)。関数を持たない型・バレル・データの表は対象外、それ以外の容認は人間裁可の`test-exception:`コメントのみ。横断テストは `nextTurnState.test.ts` のファズテスト

## 検証コマンド

```
npm run typecheck   # tsc --noEmit(エラー0が正常)
npm run lint        # Biome + 構造lint(行数+フォルダ粒度、正当化ベース) + テストの有無
npm run knip        # 未使用ファイル・export検出(--productionでテストからしか使われないexportも)
npm test            # Vitest
npm run build       # tsdown → dist/
npm run check       # 上の5つを順に全部(コミット前はこれ1本)
```

**cwdのドライブ文字が小文字(`c:...`、Git Bashなら`cd /c/...`)だと、Vitestは全テストファイルが`Cannot read properties of undefined (reading 'config')`で失敗する**。`npm test`/`npm run check`は`scripts/run-with-deadline.ts`がドライブ文字を大文字にして起動するので気にしなくてよい(2026-12-02)。**一部のファイルだけ流すときも`npm test -- <ファイルのパス>`を使い、`npx vitest`を直接起動しない**(`.claude/hooks/block-direct-vitest.mjs`がフックで止める)。VS Codeの拡張はClaude Codeを小文字のドライブ文字で起動し、Bashツールは大文字のパスへの`cd`を作業ディレクトリの外とみなして次のコマンドで小文字へ戻す(推測。Claude Codeのissueに、Windowsでパスの大文字・小文字を区別して比べる不具合が複数報告されている)ので、「大文字で入り直す」は続かない。`vitest.config.ts`の`root`や`process.chdir`でも直らない(Vitestが設定を読む前に小文字のパスから読み込まれているため。2026-12-09に試作で確認)。

**`npm test`は`scripts/run-with-deadline.ts`越しに120秒で打ち切る**(普段は全体で10秒弱)。Vitestのテストごとの時間制限は同期の無限ループを止められず、外から止めるとワーカーの`node.exe`が残るため、時間切れでプロセスごと消す(2026-12-01、地図生成の引き直しループが終わらず10分固まった)。打ち切られたら、変えたテストファイルだけを`npx vitest run <ファイル>`で流して犯人を探す。新しいループを書いたら、全体より先にそのファイルのテストを流すこと。

CI(`.github/workflows/ci.yml`)はPRと`main`へのpushでだけ同じ5つを走らせる。無料枠のプロジェクトなので日常の`develop`作業ではCIを回さず、**ローカルの`npm run check`が正**(2026-11-12本人決定)。

実機確認の手段: `npm run build && npm start`(Windows TerminalかVS Codeの内蔵ターミナル)、`npx unrun scripts/demo-renderer.ts`(レンダラー単体)、`npx unrun scripts/demo-game-end.ts`(冒険の終わりの画面を順に)、`npx unrun scripts/demo-game-end-fade.ts`(冒険の終わりの演出の案を見比べる)、`npx unrun scripts/replay-verify.ts`(リプレイ再構築)、ブラウザ版(`npm run build`のあと`npx vite preview --config web/vite.config.ts`)。

## 設計上の既知の決定

- **Dijkstraのキャッシュ廃止**(2026-07-13): 原本由来の呼び出し間キャッシュは地形変化時に古い経路を返すため除去。性能が問題になったら距離場のターンごと純粋導出で対応
- **敵チェイスの距離場化を試して撤回**(2026-07-23): 上記の対応方針を実際に試作(プレイヤー起点のBFS距離場をターン毎に1回だけ展開し、追跡中の敵はそこから隣接4マスを参照するだけにして`stepTowardPlayer`のA*呼び出しを削減)。しかしベンチマーク(`deriveEnemyTurnState`単体・実際のBOT周回の両方)の結果、**明確な高速化は一度も再現できず、密集シナリオ(同時に多数の敵が追跡)ではむしろ2倍以上遅化**した。原因はA*がヒューリスティック付きで目標まわりの局所領域しか探索しないのに対し、全域展開のBFS距離場は敵の位置に関係なく到達可能な全マスを毎回走査するため、この物量(最大でも同時待機16体程度、多くの局面は数体以下)ではA*の枝刈りの方が優る。**結論: 現状の敵数・マップ規模では per-enemy A* のままで良い**。将来ボトルネックが実測されたら、全域展開ではなく「その時点で追跡中の敵の位置だけを目標集合にした早期終了付き多点探索」のような、対象を絞った形で再検討する
- **スケジューラ未接続**: クロージャベースの`Scheduler`はシリアライズ可能な`GameState`と相性が悪い。敵の速度差は`ENEMY_ACTIONS_PER_TURN`のプレーンデータで表現(docs/tasks/game-history.md マイルストーン9)
- **イベントログはローリングウィンドウ**(直近20件)。ラン全体の履歴は持たない — ラン通算の事実が必要なら`deepestFloor`のような恒久フィールドを直接持つ(docs/tasks/game-history.md マイルストーン54の教訓)
