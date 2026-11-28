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

## Browser demo — `demo/`

No build step of its own; serve the repo root after `npm run build` and
drive it with Playwright (Chromium is pre-installed at
`/opt/pw-browsers/chromium-*/chrome-linux/chrome` in this environment —
don't run `playwright install`). `demo/main.js` reads `?seed=` from the URL.
`npm install --no-save playwright-core` if it isn't already a project
dependency; don't add it to package.json.

## Windows (the author's machine)

The two recipes above assume a Linux sandbox (tmux, a pre-installed
Chromium). On Windows neither exists:

- **Automated checks**: `npm run check` (typecheck, lint, knip, test,
  build). Run it from a cwd whose drive letter is upper-case — with a
  lower-case one (`c:...`, or `cd /c/...` in Git Bash) every Vitest file
  fails with `Cannot read properties of undefined (reading 'config')`. Use
  `cd /C/Users/...` or PowerShell's `Set-Location C:...`.
- **CLI**: there is no PTY to drive Ink from an agent session. The closest
  stand-in for a real session is a temporary, never-committed harness:
  copy `src/main.tsx` to `src/appHarness.tmp.tsx` with the final
  `render(<App />)` replaced by `export { App }`, render it with
  `ink-testing-library` from a `src/appHarness.tmp.test.tsx`, and feed real
  key sequences through `stdin.write` (`""` Enter, `""` Esc,
  `"[B"` ↓; wait ~80 ms after each, longer after Esc). Dump
  `lastFrame()` to a scratch file to look at the screens — Vitest hides a
  passing test's console output. The harness touches the real
  `~/.emoji-rogue/` (it writes `replay.json`, saves and resumes), so back
  that folder up first and restore it afterwards; delete both harness files
  before committing (2026-11-28, milestone 122). Then hand the interactive
  check to the human (Windows Terminal) and record it as pending rather
  than claiming it was done.
- **Browser demo**: Playwright with the installed Edge
  (`channel: "msedge"`, `npm install --no-save playwright-core`) — see
  milestone 77 in docs/tasks/game-history.md.
