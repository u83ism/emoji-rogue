# オリジナルRogue 5.4 仕様メモ

> 2026-07-23、「emoji-rogueはRogue忠実路線・不思議のダンジョン由来要素は削除」という方針決定を受けて作成。
> RogueBasinはこの環境からのアクセスがブロックされている(ドメイン単位でbot判定、403)ため、**実際のRogue 5.4ソースコード**(`https://github.com/lcn2/rogue5.4` — Roguelike Restoration Projectによる、実機のRogue 5.4に忠実な保守版)を直接読んで抽出した。当初は「ライセンスがフリーソフトウェアの定義上クリーンではないため、コードは引用・移植せず仕様だけを書き起こす」方針だったが、その根拠は記録が無く本人も覚えていない。2026-12-02に確かめたlcn2/rogue5.4のLICENSE(2025-05作成、2026-02最終更新)はBSD-3-Clause(著作権者 Michael Toy, Ken Arnold and Glenn Wichman)で、表示を残せば移植してよい。実際にマイルストーン123以降は本家の関数を移植しているので、`license.txt`に本家のLICENSEを全文載せている(`docs/review-2026-12-02.md`の4章)。
> 目的はbalance.tsとの照合材料。未検証な伝聞情報(RogueBasin等の二次資料)は含めず、ソース上で確認できた事実のみ記載する。

## モンスター表(26種、A〜Z)

`extern.c`の`monsters[]`テーブルより。`class`はHPのダイス数(HP = `class`d8をレベル生成時にロール)、`arm`は防御力(**低い/負が強い**、Rogueは値が小さいほど硬い設計)、`dmg`はダメージダイス("1x8"=1d8、複数回攻撃は"/"区切り)。

| 文字 | 名前 | carry% | 特殊フラグ | exp基準値 | class(HPダイス数) | arm | dmg |
|---|---|---|---|---|---|---|---|
| A | aquator | 0 | MEAN | 20 | 5 | 2 | 0x0/0x0(直接ダメージ無し、錆びさせる) |
| B | bat | 0 | FLY | 1 | 1 | 3 | 1x2 |
| C | centaur | 15 | - | 17 | 4 | 4 | 1x2/1x5/1x5 |
| D | dragon | 100 | MEAN | 5000 | 10 | -1 | 1x8/1x8/3x10(ブレス) |
| E | emu | 0 | MEAN | 2 | 1 | 7 | 1x2 |
| F | venus flytrap | 0 | MEAN | 80 | 8 | 3 | (固定・動けない) |
| G | griffin | 20 | MEAN/FLY/REGEN | 2000 | 13 | 2 | 4x3/3x5 |
| H | hobgoblin | 0 | MEAN | 3 | 1 | 5 | 1x8 |
| I | ice monster | 0 | - | 5 | 1 | 9 | 0x0(凍らせる) |
| J | jabberwock | 70 | - | 3000 | 15 | 6 | 2x12/2x4 |
| K | kestrel | 0 | MEAN/FLY | 1 | 1 | 7 | 1x4 |
| L | leprechaun | 0 | - | 10 | 3 | 8 | 1x1(金を盗んで消える) |
| M | medusa | 40 | MEAN | 200 | 8 | 2 | 3x4/3x4/2x5 |
| N | nymph | 100 | - | 37 | 3 | 9 | 0x0(アイテムを盗んで消える) |
| O | orc | 15 | GREED | 5 | 1 | 6 | 1x8(金を守る) |
| P | phantom | 0 | INVIS | 120 | 8 | 3 | 4x4 |
| Q | quagga | 0 | MEAN | 15 | 3 | 3 | 1x5/1x5 |
| R | rattlesnake | 0 | MEAN | 9 | 2 | 3 | 1x6(毒) |
| S | snake | 0 | MEAN | 2 | 1 | 5 | 1x3 |
| T | troll | 50 | REGEN/MEAN | 120 | 6 | 4 | 1x8/1x8/2x6 |
| U | black unicorn | 0 | MEAN | 190 | 7 | -2 | 1x9/1x9/2x9 |
| V | vampire | 20 | REGEN/MEAN | 350 | 8 | 1 | 1x10(最大HPを吸収) |
| W | wraith | 0 | - | 55 | 5 | 4 | 1x6(経験値を吸収) |
| X | xeroc | 30 | - | 100 | 7 | 7 | 4x4(アイテムに擬態) |
| Y | yeti | 30 | - | 50 | 4 | 6 | 1x6/1x6 |
| Z | zombie | 0 | MEAN | 6 | 2 | 8 | 1x8 |

**出現階層**: `randmonster()`が`level + (rnd(10) - 6)`でA〜Zのインデックスを決める。単純化すると「深い階ほど後ろの文字(強いモンスター)が出やすい」——26種は26階層に緩やかに対応している。

**emoji-rogueの26種との名前の対応(2026-11-26更新)**: 26種とも能力は本家5.4のもの。名前が本家と違うのは、絵文字に合わせて改名した3種(rattlesnake→🦂サソリ、black unicorn→🦏サイ、yeti→🐻雪男)と、本人の判断で名前だけ残した`thief`(盗賊、本家L=leprechaun)。経緯は`docs/design.md`のコンセプト方針と`docs/tasks/game-notes.md`の「本家ありきの絵文字割り当て見直し」。

**"thief"は本家に存在しない名前**: `thief`(金を盗んで逃げる)は本家の**leprechaun**に相当する。名前は「盗賊」のままアレンジとして残し、挙動だけ本家に合わせた(2026-11-12本人決定、マイルストーン110)。`nymph`は本家と同名・同挙動(アイテムを盗んで消える)で一致している。

**leprechaunの挙動**(`fight.c`の`attack()`と`killed()`、`rogue.h`の`GOLDCALC`、`monsters.c`の`save_throw()`):

- 攻撃が当たると所持金から`GOLDCALC`(=`rnd(50 + 10 * level) + 2`。フロアに落ちている金貨の山1つと同じ式で、階が深いほど大きい)を奪う。`save(VS_MAGIC)`に失敗すると、さらに`GOLDCALC`4回分を奪う(合計5回分)。所持金は0未満にならない。奪った後、その場から消える
- 倒すと金貨を落とす: `GOLDCALC`1回分、`save(VS_MAGIC)`に成功するとさらに4回分。ただし**最深到達階にいるとき(`level >= max_level`)だけ**
- `save(VS_MAGIC)`: d20の出目が`14 + 3 - プレイヤーレベル/2`(切り捨て)以上で成功。レベル1なら17以上=20%。protectionの指輪は目標値を下げる
- emoji-rogueの対応: 金貨の山1つ分は本家の`GOLDCALC`(2〜51+階×10)そのもの。最深到達階の条件もマイルストーン115で実装した(`GameState.deepestFloor`)。倒したときの金貨は、2026-12-10まで所持金へ直に足して文言を出していたが、本家どおり床に落とす形にした(マイルストーン149、下の「文言の中の敵の名前」の節)

## 呪い(curse)の仕様 — `things.c`の`new_thing()`

呪いは**装着不可ロックだけでなく数値ペナルティも伴う**、本家の仕様:

- **武器**: 10%の確率で呪い(`o_hplus -= rnd(3)+1` — **命中補正だけ**が1〜3下がる。ダメージ補正`o_dplus`は変わらない)、別途5%の確率(呪いでない場合)で命中補正が1〜3上がる
- **防具**: 20%の確率で呪い(`o_arm += rnd(3)+1` — Rogueは値が小さいほど硬いため、上げるほど弱化)、別途8%の確率で1〜3強化
- **指輪**(add-strength/protection/add-hit/add-damage系): `rnd(3)`が0なら呪い(効果値-1)、そうでなければ+1/+2
- **指輪**(aggravate monster/teleport): **必ず呪い**(デメリット専用の指輪という設計そのものが本家由来)

呪われたアイテムは外せない(ロック、`things.c`の`dropcheck()`)効果に加えて、上記の数値ペナルティが常に伴う。上に挙げた以外の指輪(regeneration・slow digestion・stealth・searchingなど)は呪われない。

**呪いが解ける条件**(`scrolls.c`): remove curseの巻物は装備中の武器・防具・左右の指輪の呪いを解く。**enchant weapon・enchant armorの巻物も、装備中の武器/防具の呪いを解く**(強化と同時に`ISCURSED`を落とす)。

**emoji-rogueの対応(マイルストーン110・111)**: 武器・防具の抽選と確率、指輪の「警報(aggravate monster)だけ必ず呪い」は本家どおり。武器の呪い/強化は命中補正(`hitBonus`)だけを動かし、強化の巻物は呪いも解く(マイルストーン111で対応)。強化・保護の巻物はマイルストーン119で本家どおり装備中の物に効くようにした。呪われた武器・鎧は、外すことも別の物に持ち替えることもできない(2026-11-26、本家の`wield()`の`dropcheck()`と`wear()`)。

## 戦闘計算 — `fight.c`

- **命中判定**(`swing()`): `1d20 + 命中補正(武器のhplus + 力によるstr_plus補正) >= (20 - 攻撃側class) - 防御側arm` で命中。**敵が未警戒(睡眠中/held中)の対象を攻撃する場合は命中補正に+4**(不意打ちボーナス。emoji-rogueも2026-11-21に、それまでの必中・ダメージ3倍をやめて本家どおり+4だけにした——`SLEEPING_TARGET_HIT_BONUS`、近接と投擲で共通)
- **ダメージ**: `dplus(武器補正) + 武器のダイスロール + add_dam[str](力によるダメージ補正)`。0未満にはならない(`max(0, damage)`)。防具(AC)は命中判定にだけ効き、ダメージは減らさない
- **モンスターの攻撃**: `monsters[]`のダメージ欄(例: ドラゴン`1x8/1x8/3x10`)は「/」区切りの1つずつが別々の命中判定+ダメージ。HPは`roll(レベル, 8)`、経験値は表の値+`exp_add()`(最大HPの1/8〜1/6、レベル7以上は×4、10以上は×20)
- **プレイヤーの成長**(`check_level()`、`extern.c`の`e_levels[]`・`INIT_STATS`): HP12・力16・AC10・素手1d4で開始。経験値10/20/40/…でレベルが上がり、1レベルごとに最大HP+1d10
- **自然回復**(`daemons.c`の`doctor()`): 戦闘のないターン数`quiet`を数え、レベル7以下は`quiet + レベル×2 > 20`で1回復、レベル8以上は3ターンごとに`rnd(レベル-7)+1`回復。再生の指輪は毎ターン+1。回復すると`quiet`は0に戻る。`quiet`は自分が攻撃したとき・攻撃されたときにも0に戻る(`fight.c`)
- **敵の出現**(`monsters.c`の`randmonster()`・`lvl_mons[]`): 26種を弱い順に並べた表から「階 + rnd(10) - 6」番目を引く(表の外に出たら先頭5種/末尾5種から引き直す)。部屋ごとに、金貨のある部屋は80%・ない部屋は25%で1体
- **emoji-rogueの対応(マイルストーン111、2026-11-16)**: 上の命中判定・ダメージ・モンスターの攻撃・成長・自然回復・出現の表引きを本家どおりに実装した。力(`str_plus[]`・`add_dam[]`、`misc.c`の`chg_str()`)はマイルストーン117で本家どおりにした(16で開始・3〜31・最大値を別に持つ・命中とダメージに表引きで上乗せ、投げた武器にも効く)。不意打ちはマイルストーン118で本家どおり命中+4だけにした。部屋ごとの金貨(50%)と出現率(80%/25%)はマイルストーン115で本家どおりにした。徘徊モンスター(`daemons.c`の`swander()`/`rollwand()`、`monsters.c`の`wanderer()`: 約70ターン(`spread(70)`=67〜73)待ってから4ターンごとに1/6で1体、出たら待ち直し。プレイヤーのいる部屋以外に、起きた状態で出る。ice monster・leprechaun・nymph・venus flytrap・xeroc・dragonは徘徊しない)はマイルストーン114で実装した。出現場所は2026-11-26に本家どおり「プレイヤーのいる部屋以外の、でたらめに選んだ部屋の床」にした(それまでは部屋の情報が無く、見えていない床で代用していた)。ハエトリソウの拘束ダメージ(`fight.c`の`vf_hit`: 命中のたびに1増え、外れたターンもその値を受ける)、コウモリ・ファントムの不規則な動き(`chase.c`の`chase()`: コウモリ1/2・ファントム1/5でランダムな1歩)、飛ぶ敵(`ISFLY`: コウモリ・ケストレル・グリフィン)の、プレイヤーから離れている間の2回行動(`runners()`)はマイルストーン115で実装した。ice monsterは2026-11-20にイッキーシングから置き換え、本家どおり凍らせる(命中で2〜3ターン麻痺、加算されて50ターンを超えると死ぬ。当たると`ISRUN`が下りるので、凍っている間は命中+4。アイスモンスターの攻撃は、当たっても外れても、打ち消されていても文言を出さない — `fight.c`の`attack()`の`mp->t_type != 'I'`、2026-12-06に照合)

## わな — `move.c`の`be_trapped()`

- 矢(`T_ARROW`): `swing(レベル-1, AC, 1)`で命中すると1d6、外れると矢が足元に落ちる
- ダーツ(`T_DART`): `swing(レベル+1, AC, 1)`で命中すると1d4、さらに`save(VS_POISON)`に失敗すると力-1(持続の指輪で防ぐ)。外れると何も残らない
- **emoji-rogueの対応(マイルストーン115・117・119)**: ダーツのわな(`dart`)は`T_DART`の命中判定と1d4、毒へのセーブに失敗すると力-1(力の維持の指輪で防ぐ)。矢のわな(`arrow`)は`T_ARROW`の1d6で、外れると矢が落ちる。わなは本家の8種で、踏んでも消えず、見つけると見えるようになる(マイルストーン119)

## 薬(力に関わるもの) — `potions.c`の`quaff()`

- 毒(`P_POISON`): 力が1〜3下がる(`chg_str(-(rnd(3)+1))`)。HPは減らない。幻覚も治る(`come_down()`)。持続の指輪をしていれば何も起きない
- 怪力(`P_STRENGTH`): 力が1上がる(`chg_str(1)`。最大値を超えれば最大値も上がる)
- 力の回復(`P_RESTORE`): 力が最大値に戻る
- 毒へのセーブ(`save(VS_POISON)`): d20がレベル/2(切り捨て)を引いた14以上で成功。レベル1で35%
- **emoji-rogueの対応(マイルストーン117・119)**: 毒・怪力・力の回復の薬と、力の維持の指輪は本家どおり。毒薬で死ぬことは無い

## 空腹 — `daemons.c`の`stomach()`、`misc.c`の`eat()`

- `HUNGERTIME = 1300`(開始時の満腹度)、`STOMACHSIZE = 2000`(上限)、`MORETIME = 150`、`STARVETIME = 850`
- 毎ターン`1 + 左右の指輪の消費 - (魔除け所持なら1)`減る。300未満で"Hungry"、150未満で"Weak"
- 0以下になると数値は負に進み、動ける状態なら毎ターン1/5で`rnd(8)+4`ターン気絶。`-850`を下回ると餓死
- 食料を食べると(負なら0に戻してから)`HUNGERTIME - 200 + rnd(400)`増える。上限を超えた分は捨てられ、満杯でも食べられる(`misc.c:328-331`)
- 段階`hungry_state`(0〜3)は数値から毎回出さず、変数として持つ(`daemons.c:143-182`)。300未満・150未満に**下がった**ターンにだけ1(Hungry)・2(Weak)になり(else-ifでWeakを先に見る)、3(Faint)は0以下の状態で**実際に気絶した**ときになる。食べると0に戻る(`misc.c:332`)。段階が変わったターンだけ走行フラグ(ISRUN)が消える(`daemons.c:177-182`)。だから満腹の指輪2個で数値が300以上に戻っても段階はHungryのまま
- 画面には段階名だけが出て、満腹度の数値は出ない(`io.c:202`の`state_name` = "" / "Hungry" / "Weak" / "Faint"、`io.c:238`)。食べたときのメッセージも量を言わず、果物は"my, that was a yummy %s"、食料は29%で"yuk, this food tastes awful"(経験値+1)、それ以外は"yum, that tasted good"(`misc.c:336-344`)
- 指輪の消費(`rings.c`の`ring_eat()`): regenerationは2、protection・add strength・sustain strength・stealth・maintain armorは1、searching・add hit・add damageは1/3の確率で1、see invisibleは1/5の確率で1、slow digestionは1/2の確率で-1、aggravate monster・teleportationは0
- 食料の出方(`things.c`の`new_thing()`、`new_level.c`): 1階につき9回、各36%でアイテムが出て、その16%が食料。階を作るたびに`no_food`を1増やし、3を超えていれば次に出るアイテムは必ず食料
- **emoji-rogueの対応(マイルストーン112・119、2026-11-26)**: 上の数値と挙動を実装した。魔除けを持つと消費が1減る。食料は他のアイテムと同じ抽選(1階9回・36%、その16%)で出る(マイルストーン119)。食料の1割は果物(本家の`fruit`、既定名slime-mold。emoji-rogueでは「りんご」、2026-11-27確定。地図でも持ち物でも食料と同じ🍖で、名前でだけ分かる——本家も食料はすべて`:`で、名前だけが違う(`things.c:68-80`)。2026-11-27から🍎だったのを2026-12-03に本人決定で🍖に揃えた)で、ふつうの食料は29%でひどい味がして経験値が1増える(`rnd(100) > 70`、2026-11-26)。本家のWeak段階は表示と警告だけで、戦闘の数値には効かない(`hungry_state`は`daemons.c`と`io.c`の表示でしか使われていない、2026-11-20に確認)。マイルストーン100から入れていたWeak中のダメージ-1は、マイルストーン117で外した。マイルストーン134(2026-12-03)で、段階を`GameState.hungerStage`として持ち、ステータスバーは数値をやめて段階名(普通・空腹・衰弱・飢餓。"Faint"は起きて歩いているあいだも出るので「気絶」でなく「飢餓」、2026-12-03本人決定)。**本家との差分(表示だけ)**: 本家は満腹のあいだ何も出さないが、それだと満腹度の仕組みが無いように見えるので「普通」を常に出す(2026-12-03本人決定)に、食べたときのログは回復量をやめて味だけ(「おいしかった」「ひどい味だ」、果物は「とてもおいしかった」)にした

## ダンジョン構造の定数 — `rogue.h`

- `MAXROOMS = 9`(3×3グリッドの部屋配置、GOAL_FLOORの`10`とは無関係の本家定数)
- **迷路の部屋**(`rooms.c`の`do_rooms()`・`do_maze()`・`dig()`): 部屋ごとに「暗いか(`rnd(10) < level - 1`)→暗ければ1/15で迷路」を決める。迷路はセル全体(`bsze - 1`、一番上の段は伝言の行を避けて1行下げて1行短い、左端の列は1でなく0から)に、2マスおきの点を結ぶ深さ優先の迷路を掘る(点は`r_max`まで含む)。`r_flags = ISMAZE`と代入するので暗い部屋の印は消える。扉は無く(`door()`が何もしない)、`conn()`は迷路側の端を通路マスに当たるまで引き直す。迷路の真下のセルの部屋は1行下げる(`i > 3`の判定)。迷路に入っても`enter_room()`は呼ばれない(扉を踏まないため)ので全体は見えず、`leave_room()`は何もしない。`cansee()`は暗くない部屋として同じ迷路の中を見通す(敵は迷路のどこにいても見える)。`find_floor()`は迷路では通路マスを使い、罠は置かれない(`new_level()`が通路マスを引き直す)。`putpass()`で掘るので隠し通路の抽選もある
  - **emoji-rogueの対応(マイルストーン133、2026-12-02)**: 上のとおり実装した(`floor/terrain/levelMaze.ts`ほか)。本家と違うのは2点: 左の列の迷路は0にずらさず1から始める(こちらは岩を壁として描くので、0まで掘ると左端の通路だけ壁の外側が無くなる。1〜25は左の列の普通の部屋が置かれうる範囲と同じで、箱の大きさは変わらないので乱数の消費も迷路の形も本家と同じ。2026-12-03、本人決定)。もう1点、`conn()`の引き直しは、辺の通路マスが引ける範囲の外にしか無いと終わらない(80×24の一番上の段の迷路でまれに起こりうる)ので、1000回で打ち切って同じ辺の通路マスから選ぶ。迷路のどこから入っても部屋に入った扱いにならない・照明の杖で迷路全体が見える(`enter_room()`)も本家どおり。迷路が1つ以上ある階は、2階4%・5階19%・8階30%・11階以降40%前後(各2,000階の実測)
- `AMULETLEVEL = 26`(アミュレットのある最深階。emoji-rogueの`GOAL_FLOOR`もマイルストーン111で26にした)
- `MAXPACK = 26`(持ち物所持上限。a〜zの文字と1:1。持ち物の欄はマイルストーン141でカーソル選択にしたが、文字は勝ったときの売値の一覧に残る。`pack.c`の`pack_room()`は薬・巻物・食料を重ねて持っても1個ずつ数える——矢のような「束」だけが束で1つ。emoji-rogueの`INVENTORY_CAPACITY`もマイルストーン110で26にした。1個=1スロットなので数え方も一致)

## アイテム表(`extern.c`の`*_info[]`)

出現率は各カテゴリ内での重み(数値が大きいほど出やすい)。金貨価値は本家の店売り値(emoji-rogueに店は無いので参考情報)。

### 防具8種(`arm_info`、`a_class`がAC。**値が小さいほど硬い**)

| 名前 | 出現重み | 金貨価値 | AC |
|---|---|---|---|
| leather armor | 20 | 20 | 8 |
| ring mail | 15 | 25 | 7 |
| studded leather armor | 15 | 20 | 7 |
| scale mail | 13 | 30 | 6 |
| chain mail | 12 | 75 | 5 |
| splint mail | 10 | 80 | 4 |
| banded mail | 10 | 90 | 4 |
| plate mail | 5 | 150 | 3 |

emoji-rogueもマイルストーン111でこの8種を実装した(`src/game/items/equipment/equipmentKinds.ts`)。錆び(`rust_armor()`)は本家どおり革鎧には効かず、ACが9に達すると止まる。

### 武器9種(`weap_info`+`init_dam`、ダメージは装備時/投擲時)

| 名前 | 出現重み | 金貨価値 | 装備時ダメージ | 投擲時ダメージ |
|---|---|---|---|---|
| mace | 11 | 8 | 2x4 | 1x3 |
| long sword | 11 | 15 | 3x4 | 1x2 |
| short bow | 12 | 15 | 1x1 | 1x1 |
| arrow | 12 | 1 | 1x1 | 2x3 |
| dagger | 8 | 3 | 1x6 | 1x4 |
| two handed sword | 10 | 75 | 4x4 | 1x2 |
| dart | 12 | 2 | 1x1 | 1x3 |
| shuriken | 12 | 5 | 1x2 | 2x4 |
| spear | 12 | 5 | 2x3 | 1x6 |

emoji-rogueはマイルストーン111で近接5種(mace・long sword・dagger・two handed sword・spear)、マイルストーン113で投擲系4種(short bow・arrow・dart・shuriken)と「投げる」を実装し、9種が揃った。本家の初期装備(`init.c`の`init_player()`)はメイス+1/+1・リングメイル+1・食料1・弓+1・矢で、emoji-rogueも同じ物を持って始まる。

### 薬14種(`pot_info`)

confusion / hallucination / poison / gain strength / see invisible / healing / monster detection / magic detection / raise level / extra healing / haste self / restore strength / blindness / levitation

emoji-rogueにも14種すべてがある(マイルストーン119・120で揃った)。本家に無いlife(生命の薬、Brogue由来)・paralysis(麻痺の薬)は2026-11-21に削除した。

### 巻物18種(`scr_info`)

monster confusion / magic mapping / hold monster / sleep / enchant armor / identify potion / identify scroll / identify weapon / identify armor / identify ring,wand or staff / scare monster / food detection / teleportation / enchant weapon / create monster / remove curse / aggravate monsters / protect armor

emoji-rogueにも18種すべてがある(マイルストーン119・120で揃った。識別も本家どおり5種に分けた)。

### 指輪14種(`ring_info`)

protection / add strength / sustain strength / searching / see invisible / adornment / aggravate monster / dexterity / increase damage / regeneration / slow digestion / teleportation / stealth / maintain armor

emoji-rogueにも14種すべてがある(マイルストーン119で揃った。左右に2つまで)。本家14種に無いawareness(千里眼の指輪)は2026-11-21に削除した。

### 杖/魔法棒14種(`ws_info`)

light / invisibility / lightning / fire / cold / polymorph / magic missile / haste monster / slow monster / drain life / nothing / teleport away / teleport to / cancellation

emoji-rogueにも14種すべてがある(マイルストーン120で揃った)。本家に無いstriking(打撃、出どころ不明)・sleep(眠り。本家は巻物のみ)の杖は2026-11-21に削除し、魔法の矢は本家どおり1d4+1・敵が魔法へのセーブに成功すると消える、にした。

## コマンドキー — `command.c`の`command()`、`extern.c`の`helpstr[]`

2026-11-28、タイトル画面・操作方法・図鑑の検討のために確認。

**起動時**: タイトル画面は無い。マップの前に「Hello 名前, just a moment while I dig the dungeon #番号...」と1行出すだけ(`main.c`)。ダンジョン番号はシードで、`v`でも表示される。名前は墓石とスコアに使われる。

**ターンを進めない情報系のコマンド**:

- `?` — 「character you want help for (* for all)」と聞き、押したキー1つの説明をメッセージ行に出す。`*`なら`helpstr[]`の全コマンドを画面2列に並べ、`--More--`(スペース)で閉じる(`help()`)
- `/` — 「what do you want identified?」と聞き、押した文字の正体を答える。大文字なら敵の名前、それ以外は壁・金貨・階段・扉・床・自分・通路・罠・薬・巻物・食料・武器・岩・防具・魔除け・指輪・杖のどれか(`identify()`)。品物は種類までで、個別の正体は言わない
- `D` — 「what type of object do you want a list? (* for all)」と聞き、判明済みの薬・巻物・指輪・杖を種類ごとに出す(`things.c`の`discovered()`)
- `Q` — 「really quit?」と聞き、`y`/`Y`のときだけ終える(`common.c`の`quit()`)。小文字の`q`は**薬を飲む**(quaff)

**`helpstr[]`の全コマンドとemoji-rogueの対応**(emoji-rogueでは道具の操作を持ち物画面`i`の中にまとめている):

| キー | 本家 | emoji-rogue |
|---|---|---|
| `?` | ヘルプ | 操作方法の画面を開く(マイルストーン122。キーを聞き返さない) |
| `/` | 記号の正体 | 図鑑の画面を開く(マイルストーン122。敵・アイテム・罠の全部を載せる) |
| `h` `j` `k` `l` `y` `u` `b` `n` | 8方向に1歩 | あり(矢印キー・テンキーも) |
| `H` `J` … (Shift+方向) | その方向へ走る | なし |
| `Ctrl`+方向 | 何かの隣に来るまで走る | なし |
| `f` / `F` +方向 | 瀕死になるまで/どちらかが死ぬまで戦う | なし |
| `t` +方向 | 投げる | 持ち物画面の`t` |
| `m` +方向 | 拾わずに上に乗る | なし |
| `z` +方向 | 杖を振る | 持ち物画面の`u` |
| `^` +方向 | 罠の種類を調べる | なし |
| `s` | 隠れた罠・扉を探す | あり |
| `>` / `<` | 階段を下りる/上る | あり |
| `.` | 1ターン休む | あり(スペースも) |
| `,` | 足元の物を拾う | なし |
| `i` / `I` | 持ち物一覧/1つだけ表示 | `i`のみ(持ち物画面) |
| `q` `r` `e` | 薬を飲む・巻物を読む・食べる | 持ち物画面の`u` |
| `w` `W` `T` `P` `R` | 武器を持つ・鎧を着る・脱ぐ・指輪をはめる・外す | 持ち物画面の`u` |
| `d` | 置く | 持ち物画面の`d` |
| `c` | 品物に名前を付ける | なし |
| `a` | 直前のコマンドを繰り返す | なし |
| `)` `]` `=` `@` | 今の武器・防具・指輪・能力値を表示 | なし(ステータス行に常時表示の分はある) |
| `D` | 判明済みの一覧 | なし |
| `o` | 設定を見る・変える | なし |
| `Ctrl+R` / `Ctrl+P` | 画面の再描画/直前のメッセージ | なし |
| `Esc` | コマンドの取り消し | 持ち物画面を閉じる |
| `S` | セーブ | あり |
| `Q` | 確認してから終了 | あり(マイルストーン122。終えるとタイトルに戻る) |
| `!` | シェルに抜ける | なし |
| `v` | バージョンとダンジョン番号 | なし |

## ゲームの終わり — `rip.c`の`death()`・`total_winner()`・`score()`、`common.c`の`quit()`

2026-12-03、lcn2/rogue5.4 `4b14284`で確認。ゲーム内で墓石とスコアの一覧を作るときの元(`docs/tasks/game.md`の「墓石とスコアの一覧」)。

### 終わり方は4通り

`score(amount, flags, monst)`の`flags`(スコアの記録に残る「終わり方」):

| flags | 表示(`reason[]`) | どこから | スコア(`amount`) |
|---|---|---|---|
| 0 | killed | `death()`(魔除けを持っていない) | 所持金から1/10(切り捨て)を引いた額 |
| 3 | killed with Amulet | `death()`(魔除けを持っている) | 同上 |
| 1 | quit | `quit()`(`Q`のあと`y`/`Y`) | 所持金そのまま |
| 2 | A total winner | `total_winner()`(魔除けを持って1階から上り階段を上がり、`level`が0になったとき。`command.c`の`u_level()`) | 所持金+持ち物を全部売った額 |

1/10を引くのは`death()`の中で、`purse`そのものを減らしてから墓石とスコアに使う。

### 死因(`death(monst)`の`monst`と`killname()`)

| monst | 名前 | どこで |
|---|---|---|
| 敵の文字(`A`〜`Z`) | その敵の名前(`monsters[]`の`m_name`)、冠詞あり | 戦闘(`fight.c`)。ハエトリソウの締め付けは`'F'`、レイスがレベルを奪って経験値0なら`'W'`。竜の炎(`sticks.c`の`fire_bolt()`)に焼かれたら撃った敵の文字 |
| `a` | arrow、冠詞あり | 矢の罠(`move.c`の`T_ARROW`) |
| `d` | dart、冠詞あり | 毒矢の罠(`move.c`の`T_DART`) |
| `b` | bolt、冠詞あり | 自分が撃った稲妻・炎・冷気が跳ね返って自分に当たった(`fire_bolt()`で`start == &hero`) |
| `h` | hypothermia、冠詞なし | アイスモンスターの凍結が重なって`BORE_LEVEL`を超えた(`fight.c`) |
| `s` | starvation、冠詞なし | 餓死(`daemons.c`の`stomach()`) |
| `z` | signal | 端末が切れたなど(`save.c`)。1/10を引かない。ゲームでは起きない |
| それ以外 | Wally the Wonder Badger | ウィザードモードの`death_monst()`だけ。ゲームでは起きない |

冠詞は`vowelstr()`で、母音で始まる名前なら「an」。

### 死んだとき(`death()`)

1. 所持金から1/10を引く(死因が`z`のときを除く)
2. 画面を消す
3. `tombstone`オプション(既定でオン、`extern.c`)がオンなら墓石を描く。オフなら下から2行目に「Killed by a 〜 with N gold」の1行だけ(餓死・凍死は冠詞なし)
4. スコアの処理(`score()`、下記)へ

墓石の絵(`rip[]`、画面の8行目から描く)と、上に重ねて書く文字:

```
                       __________
                      /          \
                     /    REST    \
                    /      IN      \
                   /     PEACE      \
                  /                  \
                  |                  |
                  |                  |
                  |   killed by a    |
                  |                  |
                  |       1980       |
                 *|     *  *  *      | *
         ________)/\\_//(\/(/\)/\//\/|_)_______
```

- 14行目: 名前を中央に(`center()`は`28 - (文字数+1)/2`列目から)
- 15行目: 「N Au」(1/10を引いたあとの所持金)を中央に
- 16行目: 「killed by a」の「a」を、名前の頭が母音なら「an」に(33列目)。餓死・凍死は冠詞を消す(32列目を空白に)
- 17行目: 死因の名前を中央に
- 18行目: その年を4桁で26列目に(絵の「1980」に重ねる)

### やめたとき(`quit()`)

「really quit?」で`y`/`Y`のときだけ: 画面を消し、下から2行目に「You quit with N gold pieces」。所持金は引かない。そのあとスコアの処理へ。

### 生還したとき(`total_winner()`)

1. 画面を消し、反転表示で「You Made It!」の大きな文字(`@`で描いた7行)と「Congratulations, you have made it to the light of day!」
2. 通常表示で「You have joined the elite ranks of those who have escaped the Dungeons of Doom alive. You journey home and sell all your loot at a great profit and are admitted to the Fighters' Guild.」
3. 最下行に「--More--」を出し、スペースを待つ
4. 画面を消し、「   Worth  Item」の見出しの下に、持ち物を1つずつ「a)  価値  名前」で並べ、最後に「   N  Gold Pieces」(元の所持金)。売った額は所持金に足していく。この一覧では全部の正体が明かされる(名前は`inv_name()`で、鑑定済みにしてから出す)
5. スコアの処理へ(スコアは所持金+売った額の合計)

売った額(マイナスは0にする)。emoji-rogueでは`src/game/items/itemWorth.ts`に移植済み:

| 種類 | 額 |
|---|---|
| 食料 | 2×個数 |
| 武器 | `oi_worth`×(3×(命中補正+ダメージ補正)+個数) |
| 防具 | `oi_worth`+(9−今のAC)×100+10×(その防具の元のAC−今のAC) |
| 巻物・薬 | `oi_worth`×個数。その種類が未鑑定なら半分 |
| 指輪 | `oi_worth`。怪力・増傷・守り・命中の指輪は、値が正なら+値×100、0以下なら10にする。その指輪が未鑑定なら半分 |
| 杖 | `oi_worth`+20×残り回数。その杖が未鑑定なら半分 |
| 魔除け | 1000 |

### スコアの処理(`score()`)

1. 最下行に「[Press return to continue]」を出し、Enterを待つ
2. スコアファイルを読み、今回の記録が上位に入るなら差し込む。同点は先の記録が上
3. 一覧を出す:
   - 見出し「Top 10 Scores:」(lcn2版の既定。`ALLSCORES`を切ると「Top 10 Rogueists:」)と「   Score Name」
   - 1行ずつ「順位(2桁) スコア(5桁) 名前: 終わり方 on level 階」。死んだとき(flags 0・3)は続けて「 by 〜」(冠詞つきの死因)。行の終わりに「.」
   - 階は、生還なら到達した最深階(`max_level`)、ほかは終わった階
   - 今回の記録の行は反転表示
   - スコア0の行は出さず、そこで止める
4. 上位10件(`NUMSCORES`)をスコアファイルに書き戻す
5. ゲームを終える(プロセスが終わる)

記録の中身(`score.h`の`sc_ent`): プレイヤーのID・スコア・終わり方・死因・名前(32文字まで)・階・日時。

細則:
- 名前は`name`オプション。無ければログイン名(それも無ければ「nobody」)。起動時の「Hello 名前, ...」と同じもの
- 同じ人の記録: lcn2版は`ALLSCORES`が既定で、同じ人の記録も全部残す。切ると「同じ人は1件まで(生還の記録は別)」。元の5.4の既定はどちらか未確認
- ウィザードモードを一度でも使った冒険は記録しない(`noscore`)。一覧は出る
- 起動オプション`-s`で、遊ばずに一覧だけ出す

### emoji-rogueの対応

- スコアの計算は本家どおり(`src/game/score.ts`・`src/game/items/itemWorth.ts`)
- 表示(マイルストーン135、2026-12-03): 死んだときは墓石(絵文字で描く。本人決定)、やめたときは「〜は、B3Fで冒険をやめた」と所持金、生還したときは祝いの言葉と売値の一覧を出し、そのあと上位10件のランキング(`src/shell/screens/gameEnd/`・`src/shell/ranking/`)。文言は日本語(本人決定)。ランキングはタイトルからも見られる(本家の`-s`の代わり、本人決定)。**本家との差分(表示だけ)**: 死んだ・生還した直後は、まず最後の地図をそのまま見せ、キーを押してから墓石・祝いの画面に移る。ゲームを終えずにタイトルへ戻る。保存先はCLIが`~/.emoji-rogue/ranking.json`、ブラウザ版がlocalStorage
- 死因: `DeathCause`(`src/game/events.ts`)は敵の種類・`"hunger"`・`"trap"`・`"hypothermia"`・`"bolt"`。矢の罠と毒矢の罠を`"trap"`にまとめていて、本家の`a`と`d`を区別できない。竜の炎で死んだときに竜の名前になるか、自分の杖の跳ね返りで`"bolt"`になるかは未確認
- 名前: 冒険の準備の画面で入れる(`GameState.playerName`)。前回の名前が最初から入っていて、空欄なら「名無し」(本家のログイン名の代わり、本人決定)
- 現代化として変えてよい点(`docs/design.md`のコンセプト方針の範囲で、本人が決める): 文言の日本語化、墓石の絵を絵文字でどう描くか、ゲームを終えずにタイトルへ戻ること(本家はプロセスが終わる)、スコアファイルの置き場所(CLIは`~/.emoji-rogue/`、ブラウザ版はlocalStorage)

## 文言の中の敵の名前 — `fight.c`の`set_mname()`(2026-12-10照合)

- `set_mname()`(`fight.c`:362): プレイヤーから見えず(`see_monst()`)、怪物感知も無ければ「something」(terseなら「it」)。幻覚中は、敵のマスにいま描かれている文字の怪物名(英大文字でなければ26種からランダム)。それ以外は本当の種類の名前
- 呼ぶのは5か所だけ: `fight()`(`fight.c`:112、プレイヤーの攻撃と「appears confused」)、`attack()`(:171、敵の攻撃)、`killed()`(:691、倒した)、メデューサの凝視(`monsters.c`:247「〜's gaze has confused you」)、ボルトが外れた(`sticks.c`:395「the 〜 whizzes past 〜」)
- 文言の無いもの: 杖の減速・加速・変身・テレポート・引き寄せ・打ち消し・透明化(`sticks.c`の`do_zap()`、:111〜:227。地図の文字が変わるだけ)。怪物創造の巻物で怪物が出たとき(`scrolls.c`の`S_CREATE`、:122。出せなかったときだけ「you hear a faint cry of anguish in the distance」)
- 名前を出さないもの: 金縛りの巻物は1行にまとめ、1体なら「the monster freezes」、2体以上なら「the monsters around you freeze」(`scrolls.c`の`S_HOLD`、:98)。ハエトリソウに捕まって動けないときは「you are being held」(`move.c`の`do_move()`、:94。ターンは使う)
- レプラコーンを倒したときの金貨は文言を出さず、持ち物として床に落ちる(`fight.c`の`killed()`:674と`remove_mon()`:627が`fall()`を呼ぶ。置き場所は`weapons.c`の`fallpos()`:263。周り3×3の床・通路でプレイヤーのいないマスからランダム。無ければ消える)
- emoji-rogueの対応: 名前はコアの`vision.ts`の`toEnemyName`(幻覚中の偽の姿は地図と同じ`enemies/hallucination.ts`)。マイルストーン148・149で上のとおりにした

## emoji-rogueに存在せず、本家にも存在しない要素(不思議のダンジョン由来と確認)

ソース全文を確認した範囲で、以下は本家Rogue 5.4のどこにも実装が見当たらない——`docs/idea-memo.md`が「シレン由来」と明記している通り、**本家に一切の precedent がない、完全な移植要素**:

- **クロンの風**(フロア滞在ターン数による強制排出、`WINDS_OF_KRON_*`)
- **モンスターハウス**(部屋単位の大量湧き、`MONSTER_HOUSE_*`)。本家の宝物庫(`new_level.c`の`treas_room()`。1/20の階で部屋1つに品物と1つ下の階の敵を置く)は別物で、`src/game/floor/treasureRoom.ts`に移植済み

この2つは削除対象とし、マイルストーン106で削除した。

## 参考: 本家との差分で追加検討の余地があるもの(削除対象ではなく、任意の検討事項)

以下はシレン由来ではないが、本家との忠実度という観点では差分として見つかったもの。2026-11-20に「ゲームのルールとバランスは本家のまま」という建て付けが明言されたため(`docs/design.md`のコンセプト方針)、**盗賊の名前以外はすべて本家に合わせる対象**:

- (解決済み、マイルストーン110)呪いの数値ペナルティ・持ち物上限26・盗賊の挙動は本家準拠にした。盗賊の名前だけはアレンジとして残す。残った細かい差分は各節の「emoji-rogueの対応」と`docs/tasks/game.md`のバックログを参照
- (解決済み、2026-11-20)`rat`・`ur-vile`・`icky-thing`は本家5.4に無かったので、rattlesnake(🦂サソリ)・black unicorn(🦏サイ)・ice monster(🧊)に置き換えた
- (解決済み、2026-11-21)生命の薬(Brogue由来)・杖の「striking」(出どころ不明)は、2026-11-20の方針(本家に無い要素は削除)で削除した
- (解決済み、マイルストーン111)武器は近接5種・防具は8種を本家の数値で実装し、戦闘の数値スケール全体(敵の能力値・プレイヤーHP・命中式・26階)を本家に合わせた。残った差分は「戦闘計算」節の「emoji-rogueの対応」に記載
