<h1 align="center">⚔️ emoji-rogue 🧿</h1>

<p align="center">
  <b>🌐 Language:</b>&nbsp; <a href="README.md">日本語</a> &nbsp;|&nbsp; <b>English</b>
</p>

---

<p align="center">
  <img src="docs/media/demo.gif" alt="Playing in a terminal: walking through a room walled with bricks 🧱, defeating an emu, picking up food and opening the pack" width="880" />
</p>

A CLI roguelike drawn in emoji. Rogue honed its expression within the limits of ASCII; this is an attempt to redo that spirit for today with emoji — symbols that aren't monospaced, but carry meaning. (The first in a series of emoji games.)

It began as a fork of [rot.js](https://github.com/ondras/rot.js) (fully rewritten in a functional style and modern TypeScript), with a pure-reducer game layer and an [Ink](https://github.com/vadimdemedes/ink)-based emoji renderer built on top. The game's rules are a port of the original Rogue 5.4, and no rot.js code remains (the map generators etc. were removed on 2026-12-02, the RNG and the rest rewritten on 2026-12-05; the modernized rot.js as a whole lives on in the `modernization` branch).

🎮 **Play it right now in your browser: https://emoji-rogue-497.pages.dev/demo/** (the same app as the CLI; see "Browser demo" below). Also on [itch.io](https://u83ism.itch.io/emoji-rogue)

> The Japanese [README](README.md) is the primary one; this English version follows it. Most of the developer documents under `docs/` are in Japanese only.

## 🧭 Status

Nearly complete; the current focus is polishing the UX (visuals, the feel of the controls, clarity). Rules and balance are those of the original Rogue 5.4 (checked against the `lcn2/rogue5.4` source); only the visuals, the feel of the controls and the code are modernized. Where it differs from the original (monsters renamed or given different emoji, control differences, features the original doesn't have) is summarized in [docs/rogue-5.4-differences.md](docs/rogue-5.4-differences.md) (Japanese). Every number for monsters, items and traps is in the [catalog](https://emoji-rogue-497.pages.dev/demo/catalog.en.html).

- 🧿 **Goal**: Find the Amulet of Yendor 🧿, which lies on level 26 and deeper, and bring it back to the surface to win 🎉. There is one staircase 🔽 per level, used both ways; going up requires the Amulet. The dungeon has no bottom, and monsters get stronger from level 27 on
- 🧱 **Dungeon**: The original's 3×3 grid of rooms joined by passages (each room fits in its cell, and sometimes a cell holds a junction of passages instead of a room). Lit rooms are seen whole when you enter; in dark rooms and passages you see only your surroundings (dark rooms get more common deeper down), and a dark room's floor is forgotten when you leave. Deeper levels have secret doors and passages
- 🧟 **Monsters**: The original's 26 kinds (numbers straight from 5.4's table). Monsters in rooms are asleep, and only the "mean" kinds (the original's ISMEAN flag) wake up as you approach. Some carry items. Monsters you can't see are called "something" in the log
- 🔪 **Movement and combat**: Move in 8 directions; moving into a monster attacks it. Hits and damage use the original formulas (strength, level, AC, weapon bonuses)
- 📜 **Items**: The original's 9 weapons, 8 armors, 14 potions, 18 scrolls, 14 rings and 14 wands. Potion colors, scroll titles, ring stones and wand materials are shuffled every run, and you don't know what something is until you use or identify it (using an item whose effect has nothing visible to show doesn't identify it). Wands have charges and are zapped in a chosen direction. Weapons can be thrown in a chosen direction
- 🍖 **Food, traps and gold**: Same numbers as the original. There are 8 kinds of trap, revealed by stepping on them or by searching (`s`). Your score is the gold you bring back
- 📖 **Title, controls and encyclopedia**: The game opens on a title screen (New game, Continue, Controls, Encyclopedia, Ranking, Replay, Language, License, Quit). New game asks for a name (pre-filled with last time's; blank means "Nameless") and a seed (blank for a random dungeon). During play, `?` opens the controls and `/` the encyclopedia (every monster, item and trap), which starts from a contents page. Menus, page turning and replays work with the arrow keys, hjkl or the numeric keypad (8 2 4 6)
- 🏆 **End of the adventure and ranking**: As in the original, death shows a tombstone (drawn in emoji); escaping shows a congratulation and the sale value of everything you carried out; then the top-10 ranking (quitting is recorded too). The ranking is kept in `~/.emoji-rogue/ranking.json` (localStorage in the browser)
- 📼 **Save and replay**: `S` saves and quits (one slot; resume from Continue on the title screen next time — the save is consumed on resume). Every run's inputs are logged to `~/.emoji-rogue/replay.json`, which together with the seed reproduces every turn. From 1.0.0 on, a suspended save keeps loading after an update; a replay plays only on the release that recorded it (after an update, Replay leaves the title menu)
- 🌐 **Languages**: Japanese, English, and Chinese (Simplified and Traditional). The CLI picks, in order: `--lang=`, the language last chosen under Language on the title screen, then the system locale; otherwise English. The browser version follows the browser's language settings. Every language other than Japanese was translated with Claude

<p align="center">
  <img src="docs/media/screenshot-ja.png" alt="The game in Japanese: fighting a bat in a brick room at the end of a grey passage" width="600" />
</p>

## 🚪 How to play

With Node.js 22 or later, play right away without installing anything (see "Requirements" below for the terminal):

```
npx emoji-rogue
```

To start on a given seed: `npx emoji-rogue --seed=12345` (the same as the browser demo's `?seed=`); this skips the title screen. To choose the language: `npx emoji-rogue --lang=en` (`ja`, `en`, `zh-Hans`, `zh-Hant`).

To run from source:

```
npm ci
npm run build
npm start   # pass options after --, as in npm start -- --seed=12345
```

### 🎮 Controls

The keys are the original Rogue's (the numeric keypad and arrow keys are additions). Item actions are gathered on the inventory screen, and a few of the original's commands aren't there yet ([docs/rogue-5.4-differences.md](docs/rogue-5.4-differences.md), Japanese).

**🗺️ Map**

| Action | Keys | Notes |
|---|---|---|
| Move / attack | Arrow keys / `h` `j` `k` `l` / numeric keypad | Moving into a monster attacks it |
| Move diagonally | `y` `u` `b` `n` / keypad `7` `9` `1` `3` | The keypad works with NumLock on or off |
| Rest | `.` / Space | Adjacent monsters still attack. Hold to keep resting; it stops while a monster is in view or after you lose HP; then each press rests for one turn only |
| Search | `s` | Searches the 8 squares around you for hidden traps, doors and passages; one search may not find them. Deeper levels hide more. Held down, it stops like resting while a monster is in view |
| Run | Shift+`h` `j` `k` `l` / `y` `u` `b` `n` / Shift+arrow keys or keypad | Keeps walking that way. With NumLock on, Shift and the keypad cannot run (Windows sends a plain arrow, Shift taken off). Stops at turnings, forks, doors, stairs and things, when a monster comes into view and when you lose HP. The same as walking step by step: the rules do not change |
| Go down stairs | `>` (Shift+`.`) | On the stairs 🔽. Walking onto them asks whether to go down: ←→ to choose, Enter to take, Esc to stay |
| Go up stairs | `<` (Shift+`,`) | Only while carrying the Amulet 🧿 |
| Save | `S` | Save and quit; resume from Continue next time |
| Controls | `?` | Takes no turn |
| Encyclopedia | `/` | Monsters, items and traps. Takes no turn |
| Message log | `M` (Shift+`m`) | The last 20 messages. Takes no turn |
| Discoveries | `D` (Shift+`d`) | The potions, scrolls, rings and wands you have identified, and the kinds you have named. Takes no turn |
| Quit | `Q` | Confirm with `y` to quit to the title (nothing is saved) |

**🎒 Inventory** (up to 26 items, as in the original)

| Action | Keys | Notes |
|---|---|---|
| Open / close | `i` | |
| Move the cursor | ↑↓ / `j` `k` / keypad `8` `2` | ←→ (`h` `l`) switch columns |
| Choose | `Enter` | Choosing an item offers Use, Throw and Drop. Only unequipped weapons can be thrown. An identify scroll then asks for its target. An unidentified potion, scroll, ring or wand also offers Name (a name for its kind; takes no turn) |
| Wand / throw direction | Direction keys | After using a wand or throwing a weapon, the inventory closes back to the map; choose the direction |
| Set on `t` | `Enter` | An unequipped weapon also offers "Set on t" (its row then reads "(t to throw)"; takes no turn). Pressing `t` on the map then goes straight to choosing the direction to throw it (emoji-rogue's addition, not in the original) |
| Back / close | `Esc` | Back one step |

Traps you've found are shown as 🪤 and go off every time you step on them.

**If you use an IME (Japanese, Chinese, etc.), switch it to direct (half-width) input.** In full-width mode, every key other than the arrows (hjkl, rest, inventory, log, save, quit and so on) is swallowed by the IME and never reaches the game. The screen warns you when it detects full-width input.

## ⚠️ Requirements (important)

- **Node.js >= 22**
- **A terminal of at least 160 columns × 32 rows.** The map shows the original's full 80×24 screen at once (no scrolling), and each emoji takes 2 columns. If the terminal is smaller, the game asks you to enlarge it. In Windows Terminal, maximize the window or shrink the font with `Ctrl`+`-`
- **Windows Terminal, or VS Code's integrated terminal** (Windows Terminal is the default on Windows 11, so it works as is there). VS Code's terminal counts emoji from Unicode 13.0 on as 1 column, so when `TERM_PROGRAM=vscode` is set at startup the game adds a space after those emoji to keep the columns aligned. Color emoji are drawn through the terminal's font fallback (Segoe UI Emoji), so any monospaced font works as the configured font. Tested with Windows Terminal's default font (Cascadia Mono / Cascadia Code)
- The legacy console host (conhost) can't draw color emoji and is **not supported**
- **macOS and Linux terminals are untested.** It should work wherever the terminal draws color emoji 2 columns wide through font fallback — reports are welcome. If in doubt, try the [browser demo](https://emoji-rogue-497.pages.dev/demo/) first

**Display glitches are a known limitation, not necessarily a bug.** How wide emoji are drawn, and which ones are supported, depends on the terminal, the OS and the font generation. This project deliberately doesn't measure widths at runtime (it can't be trusted for emoji); instead it fixes every tile at 2 columns and uses a curated set of technically stable emoji. It's a modern take on the old roguelike culture of "the player sets up the font". Details in [docs/design.md](docs/design.md) (Japanese).

## 🕹️ Browser demo

For when you don't have a suitable terminal: https://emoji-rogue-497.pages.dev/demo/ (the latest `main`). It is the very same Ink app as the CLI, running in a terminal inside the page ([xterm.js](https://xtermjs.org/)). The title, controls, encyclopedia, license and effects are all the same as in the CLI; the page holds nothing but the terminal.

The only differences from the CLI come from the browser having no process (`web/browserPlatform.ts`):

- Saves (`S`) and replays are kept in `localStorage`. After saving you return to the title and can resume from Continue
- Quit on the title screen returns to the title
- The seed is given in the URL as `?seed=123` (like the CLI's `--seed=`, it skips the title and starts on that map)

```
npm run build     # Vite writes web/ out to demo/ (demo/ is a build output, not in git)
npx vite preview --config web/vite.config.ts
```

The catalog of monsters, items and traps is at `catalog.en.html` beside the game page (`web/catalog.en.html`; Japanese, Simplified and Traditional Chinese versions alongside). The game page doesn't link to it.

## 📚 Documents

Developer documents are in Japanese.

- [CHANGELOG.md](CHANGELOG.md) — what changed in each release (Japanese and English)
- [docs/architecture.md](docs/architecture.md) — how to read the codebase
- [docs/design.md](docs/design.md) — product concept and emoji policy
- [docs/rogue-5.4-differences.md](docs/rogue-5.4-differences.md) — differences from Rogue 5.4 (for players)
- [docs/rogue-5.4-spec.md](docs/rogue-5.4-spec.md) — spec notes transcribed from the 5.4 source, and how emoji-rogue maps to them
- [docs/catalog.md](docs/catalog.md) — every monster, item and trap (generated from the game data with `npm run docs:catalog`)
- [docs/glossary.md](docs/glossary.md) — proper nouns in all four languages
- [docs/function-inventory.md](docs/function-inventory.md) — every function, classified pure or effectful by its body, and where names disagree with the naming rules
- [docs/emoji-policy.md](docs/emoji-policy.md) — technical criteria for choosing emoji (with ADRs)
- [docs/emoji-registry.md](docs/emoji-registry.md) — current emoji assignments and rejected candidates
- [docs/tasks/game.md](docs/tasks/game.md) — game development task tracker

## 🧰 Just the modernized rot.js core

The rot.js that was only modernized, with no game-specific code, is kept separately on the **`modernization` branch**. Its eight map generators, FOV, A*/Dijkstra, schedulers and so on behave the same as the original (verified down to the order of RNG draws), as ESM + strict TypeScript with no classes. See that branch's README.

## 📄 License

[BSD-3-Clause](license.txt) (© 2026 ゆうやみ / yu-yami). [license.txt](license.txt) also carries the notices of what this builds on: [Rogue 5.4](https://github.com/lcn2/rogue5.4), source of the rules and part of the game logic (© Michael Toy, Ken Arnold and Glenn Wichman, BSD-3-Clause), and the Alea RNG (© Johannes Baagøe, MIT). No code from the original fork, [rot.js](https://github.com/ondras/rot.js) (© Ondřej Žára), remains, so it is credited in the acknowledgements. In the game, choose License on the title screen. The browser version also points to the license list of the bundled npm packages (`third-party-licenses.md`, written by Vite at build time beside the page).
