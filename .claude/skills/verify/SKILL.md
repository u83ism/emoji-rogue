---
name: verify
description: Project-specific recipe for driving emoji-rogue's real surfaces (CLI TUI, browser demo) during verification. Use alongside the general verify skill.
---

# emoji-rogue verify recipe

## CLI (Ink TUI) — `src/main.tsx`

Ink needs a real TTY (`useInput` throws "Raw mode is not supported" on
piped/non-TTY stdin). `tmux` gives a real PTY without a physical terminal:

```bash
npm run build
tmux -L verify_emoji_rogue new-session -d -s main -x 220 -y 50
tmux -L verify_emoji_rogue send-keys -t main "node dist/main.mjs --seed=42" Enter
sleep 1
tmux -L verify_emoji_rogue capture-pane -t main -p   # full pane text, incl. emoji grid
tmux -L verify_emoji_rogue send-keys -t main "l"     # one key per send-keys call
sleep 0.3
tmux -L verify_emoji_rogue send-keys -t main "Q"     # "really quit?"
tmux -L verify_emoji_rogue send-keys -t main "y"     # quit the run → title
tmux -L verify_emoji_rogue kill-server
```

- `--seed=<n>` skips the title and makes runs reproducible for comparison
  (two processes with the same seed must render an identical initial
  dungeon). Without it the title comes first (Enter → 冒険の準備 → Enter).
- State lands in `~/.emoji-rogue/` — `save.json` (suspend-save, consumed
  when つづきから resumes it) and `replay.json` (full action log, overwritten each run, **not**
  consumed on load). Inspect these directly after a session instead of
  re-deriving state from the pane capture.
- `npx unrun scripts/replay-verify.ts` reconstructs the last session's
  `replay.json` via `buildReplayGameState` and prints floor/HP/status — a
  fast way to cross-check a live session against the reducer without
  re-reading the whole pane transcript.
- Clean up `~/.emoji-rogue/` between unrelated verification runs so an old
  save/replay doesn't leak into the next one.

## Browser — `web/` (built into `demo/`)

The browser page runs the CLI's own Ink app in a terminal emulator
(xterm.js), so it is also the easiest way to *see* the real screens from an
agent session: `npm run build`, then serve `demo/` with Vite's preview
(`preview({ configFile: "web/vite.config.ts" })` from a script, or
`npx vite preview --config web/vite.config.ts`) and drive it with
Playwright (Chromium is pre-installed at
`/opt/pw-browsers/chromium-*/chrome-linux/chrome` in a Linux sandbox —
don't run `playwright install`). Keys go to the terminal with
`page.keyboard.press` (wait ~250 ms after each); take screenshots and read
them. `?seed=<n>` skips the title like the CLI's `--seed=`. Saves and
replays live in `localStorage` (`emoji-rogue-save`,
`emoji-rogue-replay`). `npm install --no-save playwright-core` if it isn't
already a project dependency; don't add it to package.json.

What the browser can't show: the CLI's own terminals (Windows Terminal's
emoji widths differ from xterm.js's — the browser matches VS Code's
terminal, profile `vscode`), and the CLI-only effects (files under
`~/.emoji-rogue/`, ending the process).

## Windows (the author's machine)

The two recipes above assume a Linux sandbox (tmux, a pre-installed
Chromium). On Windows neither exists:

- **Automated checks**: `npm run check` (typecheck, lint, knip, test,
  build).
- **CLI**: there is no PTY to drive Ink from an agent session. To look at
  the screens, prefer the browser page above (same app, real rendering).
  For text-level checks, render `App` (src/shell/screens/app.tsx) with a
  fake `Platform` through `ink-testing-library` — `app.test.tsx` shows
  how — and feed keys through `stdin.write` (`""` Enter, `""` Esc,
  `"[B"` ↓; wait ~80 ms after each, longer after Esc). A fake
  Platform keeps the real `~/.emoji-rogue/` untouched. Either way, hand the
  interactive check in Windows Terminal to the human and record it as
  pending rather than claiming it was done.
- **A script that calls Ink's `render` itself** (the `scripts/demo-*.ts`
  mock-ups): preload `tty-shim.mjs` (next to this file), pipe the keys in
  late enough for unrun's bundling (~7 s), and read the frame `WAIT` ms
  after the first key:
  ```bash
  (sleep 7; printf "3"; sleep 20) | WAIT=850 FORCE_COLOR=3 \
    NODE_OPTIONS="--import file:///C:/Users/u83/Documents/repository/emoji-rogue/.claude/skills/verify/tty-shim.mjs" \
    timeout 25 npx unrun scripts/demo-game-end-fade.ts > out.txt 2>&1
  ```
  `FORCE_COLOR=3` keeps the colors, which come out as `38;2;r;g;b` (text)
  and `48;2;r;g;b` (background) — read brightness from those. Ink redraws
  only what changed, so text with the escapes stripped can look shifted:
  trust it for what is shown, not for the column. Worked out by hand over
  five tries on 2026-12-11.
- **An animation that hands over to a still screen**: compare its last
  frame with the screen it hands over to — same colors, same columns. On
  2026-12-11 a mock-up's fade ended on its own colors and centering, then
  swapped to the game's page in named yellow one column to the right; only
  the frames mid-fade had been checked, and the human caught the jump.
- **Browser**: Playwright with the installed Edge
  (`channel: "msedge"`, `npm install --no-save playwright-core`) — see
  milestone 128 in docs/tasks/game-history.md.
