# Changelog

emoji-rogueの変更履歴です。版の番号は[セマンティック バージョニング](https://semver.org/lang/ja/)に従い、遊ぶ人から見た互換(操作・中断セーブ・起動の引数)で決めます。
The release history of emoji-rogue. Version numbers follow [Semantic Versioning](https://semver.org/), judged by compatibility as players see it (controls, suspended saves, command-line options).

## 1.1.0 (2026-12-12)

### 日本語

1.0.0のあとの、操作感と見た目のブラッシュアップをまとめた版です。ルールとバランスはこれまでどおり原作Rogue 5.4のままで、本家とずれていたところを本家に合わせ直しました。

```
npx emoji-rogue@latest
```

#### ⚠️ 1.0.0から変わる操作

- **ログを見返すキーが `L` から `M` に変わりました。** `L`(Shift+l)は、東へ走るキーになりました。

#### ✨ 新しい操作

- **🏃 走る**: Shift+`h` `j` `k` `l` / `y` `u` `b` `n`、またはShift+矢印キー・テンキーで、その方向へ歩き続けます。曲がり角・分かれ道・扉・階段・物の手前、敵が見えたとき、HPが減ったときに止まります。1歩ずつ歩いたのと同じ扱いで、ルールは変わりません(NumLockがオンのときは、Shift+テンキーでは走れません)
- **📖 発見の一覧(`D`)**: 正体の分かった薬・巻物・指輪・杖と、自分で名前を付けた種類を一覧で見られます。ターンは進みません
- **🏷️ 呼び名**: 持ち物の欄で、正体の分からない薬・巻物・指輪・杖を選ぶと「なまえをつける」が出ます。付けた呼び名は、正体が分かるまで持ち物の行に出ます(「茶色の薬「たぶん回復」」)
- **🎯 投げる武器を`t`に登録**: 持ち物の欄で装備していない武器を選ぶと「tに登録する」が出ます。登録すると、地図で`t`を押すだけで、すぐ投げる向きを選べます(原作には無い、emoji-rogueの追加)
- **🔽 階段の選択肢**: 階段に歩いて乗ると、「下りる/下りない」を←→で選んでEnterで決められます(Escでやめる)。魔除けを持っていれば「上る」も並びます。これまでどおり`>`/`<`でも上り下りできます
- 投げる向き・杖を振る向きを選んでいるあいだは、持ち物の画面を閉じて地図を見せるようにしました

#### 🎨 演出

- 冒険の終わりの各ページ(墓・生還・売値の一覧)と、終わった直後のランキングで、文字が左上から1字ずつ現れます。キーを押すと演出を飛ばせます
- HPが減ったとき、バーの減った分を一瞬赤く残してから縮めます

#### 🐛 原作Rogue 5.4に合わせた修正

- 盗賊を倒したときの金貨は、所持金に直に入らず、本家どおり近くの床に落ちるようになりました。拾いに行ってください。倒した敵が持ち物を落とす場所も、本家どおり周りのマスからランダムに選ぶようにしました
- 幻覚中は、ログに出る敵の名前も、地図に描かれている偽の怪物の名前になりました
- 杖(減速・加速・変身・テレポート・引き寄せ)と怪物創造の巻物で、本家には無いメッセージを出さないようにしました
- 金縛りの巻物のメッセージを、本家どおり1行にまとめました。ハエトリソウに捕まったときとメデューサの凝視のメッセージも、本家に合わせました

#### 🔧 そのほかの修正

- タイトルのロゴを飛ばしたときと、リプレイを始めたときに、画面が1コマ遅れて切り替わっていたのを直しました

#### 💾 セーブとリプレイ

- **1.0.0の中断セーブは、そのまま「つづきから」で再開できます**(読み込むときに今の形式へ変換します)
- **1.0.0で記録したリプレイは、1.1.0では再生できません**(タイトルの「リプレイ」が出なくなります)。乱数の使い方が変わり、同じ操作でも別の冒険になるためです

#### 🧰 開発者向け

- パッケージの`emoji-rogue/game`(`exports`の`./game`)は、開発用スクリプトのための内部用です。版の番号は、その中身の互換を約束しません

### English

A round of polish on controls and visuals since 1.0.0. Rules and balance are still exactly those of the original Rogue 5.4; a few places that had drifted from it now match it again.

```
npx emoji-rogue@latest
```

#### ⚠️ Changed from 1.0.0

- **The message log key moved from `L` to `M`.** `L` (Shift+l) now runs east.

#### ✨ New

- **🏃 Running**: Shift+`h` `j` `k` `l` / `y` `u` `b` `n`, or Shift+arrow keys / numpad, keeps walking in that direction. You stop at corners, forks, doors, stairs and items, when a monster comes into view, and when you take damage. It counts as ordinary single steps, so the rules are unchanged. (With NumLock on, Shift+numpad does not run.)
- **📖 Discoveries (`D`)**: lists the potions, scrolls, rings and wands you have identified, plus the kinds you have named. Takes no turn.
- **🏷️ Naming**: select an unidentified potion, scroll, ring or wand in the inventory to give its kind a name. The name is shown in the inventory until the kind is identified.
- **🎯 Quick throw with `t`**: select an unequipped weapon in the inventory and choose "Set on t". Pressing `t` on the map then goes straight to picking a direction. (An emoji-rogue addition, not in the original.)
- **🔽 Stairs prompt**: walking onto the stairs offers Go down / Stay — pick with ←→, confirm with Enter, or press Esc to stay. With the Amulet, Go up is offered too. `>` / `<` still work as before.
- While picking a direction to throw or zap, the inventory closes so you can see the map.

#### 🎨 Visuals

- The end-of-run pages (tombstone, victory, sales list) and the ranking shown right after a run now reveal their text one character at a time from the top left. Press any key to skip.
- When you lose HP, the lost part of the bar stays red for a moment before shrinking.

#### 🐛 Matching Rogue 5.4

- Gold from a slain thief (the original's leprechaun) is no longer added to your purse directly; as in the original, it drops on a nearby floor tile for you to pick up. Items dropped by slain monsters now land on a random nearby tile, as in the original.
- While hallucinating, monster names in the log match the fake monsters drawn on the map.
- Wands of slow / haste / polymorph / teleport-away / teleport-to and the scroll of create monster no longer print messages the original does not.
- The hold monster scroll's message is a single line, as in the original. The messages for being held by a venus flytrap and for the medusa's gaze also match it now.

#### 🔧 Other fixes

- Skipping the title logo and starting a replay no longer switch the screen one frame late.

#### 💾 Saves and replays

- **Saves from 1.0.0 still load with Continue** (they are converted to the new format when loaded).
- **Replays recorded with 1.0.0 do not play in 1.1.0** (Replay no longer appears on the title screen). How randomness is drawn has changed, so the same inputs would make a different run.

#### 🧰 For developers

- The package's `emoji-rogue/game` export is internal, there for the development scripts. Version numbers promise nothing about its shape.

## 1.0.0 (2026-12-09)

### 日本語

- npmで公開しました(`npx emoji-rogue`で起動。Node.js 22以上)
- この版から、版を上げても中断セーブはそのまま読めます。リプレイは記録した版でだけ再生できます

### English

- Published on npm (`npx emoji-rogue` to play; Node.js 22 or later).
- From this release on, suspended saves keep loading after an update. A replay plays only on the release that recorded it.
