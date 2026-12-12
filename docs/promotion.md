# 宣伝の進め方と記録

1.0.0の公開(2026-12-09)に合わせて始めた宣伝の、済んだこと・残りの手順・素材の置き場所・投稿の記録。宣伝先のルールは2026-12-08に調べた時点のもので、投稿の前に本家で確かめ直す。

方針: 費用をかけず、関心のある人にだけ届ける。技術駆動のデモ作品として、ローグライク界隈(「Rogue 5.4に忠実」)と技術者(「純粋リデューサ・絵文字の幅」)の2方向に出す。

## 済んだこと

- 英語のREADMEと言語の切り替え、OGPの日英併記、GitHubの説明文とtopics、npmのkeywords
- npm公開(`npx emoji-rogue`で起動。1.1.0が`latest`(2026-12-12)、0.1.0は非推奨。版ごとの変更はリポジトリの`CHANGELOG.md`とGitHubのRelease)
- READMEの冒頭にGIF、言語の項目に日本語のプレイ画面(`docs/media/`)
- Qiitaの技術記事
- RogueBasinのゲームのページ、トップページの新作告知(Newsのページ)、JavaScriptのページの一覧、Recently Updated Roguelikesの表(1.1.0から)
- itch.ioにブラウザ版を登録(HTML5、AI生成の申告はText & DialogとCode)
- rothgar/awesome-tuisのGamesの節に1行足すPR(マージ待ち)

## 残りの手順(おすすめの順)

1. **r/ClaudeAIなどAI向けのコミュニティで紹介の投稿** — 「Claude CodeでRogue 5.4を忠実に移植した話」として出す。r/ClaudeAIのルール7(作品紹介)は、自分がClaudeで作ったもの・Claudeがどう助けたかを詳しく・無料で試せると明記・宣伝口調は控えめ・**投稿者のカルマが100超**。2026-12-09時点でカルマが足りず、まだ出せない(カルマ稼ぎのための書き込みはしない)。英語の下書きは素材フォルダの`reddit-claudeai-draft.txt`
2. **反応を見てr/roguelikesとShow HN** — どちらも一度きりなので、1.で手応えを確かめてから。どちらもAIで作った作品の扱いを出す前に確かめる
   - r/roguelikes: プレイヤー向け。宣伝の投稿は3か月に1回までのようだ(非公式のミラーで見たルール)。「5.4のルールとバランスのまま」が売り
   - Show HN: 「その場で試せるもの」が条件で、ブラウザ版で満たす。タイトルは`Show HN: `で始め、誇張せず事実だけを書く。AIで作った作品の扱いが議論になっている(まだルールではない)ので、AIで開発したことは隠さず書く
3. **awesome系のリストにPR** — [rothgar/awesome-tuis](https://github.com/rothgar/awesome-tuis)(Gamesの節。2026-12-09にPR済み。条件は「リポジトリが6か月以上前からある」ことで、CIが判定して満たさないPRを自動で閉じる。各節はアルファベット順)。一行足すPRで載る。ほかに挙げていたigor47/awesome-tuisとlichuanky/awesome-command-line-appsは、どちらも個人のフォークで何年も更新が無く、後者のフォーク元(herrbischoff/awesome-command-line-apps)もアーカイブ済みのため出さない(2026-12-09に確認)
4. **日本語の技術記事の続き** — Zennやはてなブログ(Rogue 5.4の移植、絵文字の文字幅の問題の避け方など)をXで告知する

### 時期や条件があるもの

- **r/roguelikedevは出さない**(2026-12-09に判断) — wikiのルール(https://old.reddit.com/r/roguelikedev/wiki/rules )の冒頭に「Primarily AI-developed games please use AI-oriented communities instead」とあり、emoji-rogueは主にClaude Codeで開発しているため当たる。それ以外の決まりは、紹介の投稿は1作品1回までのテキスト投稿、続報は毎週のSharing Saturday、1.0のような節目はもう一度投稿してよい

- **Roguelike Celebration** — ローグライクのカンファレンス。講演の募集は例年4〜7月。「Rogue 5.4を関数型で移植した話」でライトニングトーク(10分)に応募する候補
- **Inkの「Who's Using Ink」** — 本家は「AIが全部書いたPRは受け付けない」と明記している。スターが集まってから、本人の手で出す
- **Curlie**(Webディレクトリのローグライクのカテゴリ) — 説明は25語以内、宣伝口調は禁止
- **RogueBasinのRogueのページ** — 「Notable modern examples include:」の一覧に1行足す(任意。下書きは`roguebasin-draft.txt`の(3))
- **ニュースレター**(Node Weekly等) — 投稿の窓口は見つからない。話題になれば拾われることがある程度

### 宣伝とは別に直すとよいもの

- **OGP画像**: 今は⚔️だけの正方形(`summary`のカード)。横長のプレイ画面(`screenshot-en2.png`、950×492)に替え、`summary_large_image`にすると、リンクを貼ったときの見栄えが大きく変わる
- **itch.ioのzip**: ブラウザ版を直したら上げ直す(`demo/`の中身を`tar`でzipにする。PowerShell 5.1の`Compress-Archive`は区切りが`\`になり、itch.ioで読めないことがある。Git Bashの`tar`は`C:`をホスト名と読んで失敗するので、Windows付属の`C:\Windows\System32\tar.exe -a -c -f <zip> *`を使う)。公式のコマンドツール`butler`で自動化もできる

## 素材の置き場所

| 素材 | 場所 |
|---|---|
| READMEで使う画像 | リポジトリの`docs/media/`(npmのパッケージには入らない) |
| 宣伝用の素材(gitの外) | `C:\Users\u83\Documents\material\emoji-rogue\` |

素材フォルダの中身:

- `emoji-rougue-demo.mp4` — 編集済みの動画(Reddit・X用)。`Animation.gif`はそこから作ったGIF(1920×700)
- `screenshot-en-1.png` / `screenshot-jp-1.png` — タイトル画面(🧿のロゴで撮り直したもの)
- `screenshot-en2.png` / `screenshot-jp-2.png` — プレイ画面
- `*-600.png` / `*-250.png` — RogueBasin用の縮小版(RogueBasinはサーバーで縮小できず、`thumb`やサイズ指定がエラーになるため)
- `itch-cover-630x500.png` — itch.ioのカバー画像
- `emoji-rogue-web-1.0.0.zip` — itch.ioに上げたブラウザ版
- `emoji-rogue-web-1.1.0.zip` — itch.ioに上げた1.1.0のブラウザ版
- `roguebasin-draft.txt` / `itch-draft.txt` — 各ページに貼った文の下書き
- `roguebasin-draft-1.1.0.txt` — 1.1.0のときにRogueBasinに貼った文(版を上げるときの手順の見本: Newsは1ゲーム1行で前の行は`Old news/2026`へ移す、Recently Updated Roguelikesの行、ゲームのページの版と日付)

## 公開している場所

| 場所 | URL |
|---|---|
| GitHub | https://github.com/u83ism/emoji-rogue |
| npm | https://www.npmjs.com/package/emoji-rogue |
| ブラウザ版(Cloudflare) | https://emoji-rogue-497.pages.dev/demo/ |
| itch.io | https://u83ism.itch.io/emoji-rogue |
| RogueBasin | https://www.roguebasin.com/index.php?title=Emoji-rogue |

## 投稿の記録

投稿の回数に制限のある場所があるので、出したら記録する。

| 日付 | 場所 | URL | 反応・メモ |
|---|---|---|---|
| 2026-12-09 | npm | https://www.npmjs.com/package/emoji-rogue | 1.0.0を公開 |
| 2026-12-09 | RogueBasin | https://www.roguebasin.com/index.php?title=Emoji-rogue | ページ作成、Newsに告知、JavaScriptのページの一覧に追加 |
| 2026-12-09 | itch.io | https://u83ism.itch.io/emoji-rogue | ブラウザ版を公開 |
| 2026-12-09 | rothgar/awesome-tuis | https://github.com/rothgar/awesome-tuis/pull/1083 | Gamesの節に1行足すPR。フォークはu83ism/awesome-tuis |
| 2026-12-12 | npm | https://www.npmjs.com/package/emoji-rogue | 1.1.0を公開(npmのページのREADMEにGIFとitch.ioのリンクが載った) |
| 2026-12-12 | GitHub | https://github.com/u83ism/emoji-rogue/releases/tag/v1.1.0 | 1.1.0のRelease(CHANGELOG.mdの1.1.0の項目) |
| 2026-12-12 | itch.io | https://u83ism.itch.io/emoji-rogue | ブラウザ版を1.1.0に上げ直した(`emoji-rogue-web-1.1.0.zip`) |
| 2026-12-12 | RogueBasin | https://www.roguebasin.com/index.php?title=News | 1.1.0をNewsに告知し、1.0.0の行を`Old news/2026`へ移した。Recently Updated Roguelikesに行を足し、ゲームのページの版を1.1.0にした |
