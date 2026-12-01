# Figma Booster — Figma plugin

A Figma plugin: a horizontal collapsible toolbar (section tools, dark-theme copies, art-task
sizing, translator, dev status, grid/component, Master-style component tools, custom JSON "Code"
buttons, Fill, Ask AI) plus an animated pet that follows the AI agent on the MCP bridge (Clawd for
Claude; whale, moon rabbit, capybara, chat bubble for DeepSeek, Kimi, Qwen, ChatGPT).

## Full reference
**Read [`docs/CLAUDE.md`](docs/CLAUDE.md) before changing the plugin** — architecture, message
protocol, toolbar/pet logic, code.ts features, the JSON-recipe system, and Figma-mockup notes.

## Essentials
- **Two runtime contexts:** `src/code.ts` (plugin sandbox — has `figma`, no DOM/eval) and
  `ui.html` (iframe UI — has DOM, no `figma`). They talk only via `postMessage`.
  `src/mcp-commands.ts` is bundled into the sandbox; `tools/mcp-socket.mjs` is the local MCP relay
  (origin check, agent detection via `tools/agent-detect.mjs`); `tools/booster-mcp.mjs` is the
  Booster MCP server (agent functions, Ask AI tasks); `tools/claude-terminal.mjs` runs the **Claude**
  button's terminal (real `claude` in `node-pty`, drawn by xterm.js — `npm run build:xterm` inlines it); `tools/relay-service.mjs` installs the relay as a macOS
  LaunchAgent (`npm run relay:install`). Agent pets: `pets/make-pets.mjs` →
  `npm run build:pets` inlines them into `ui.html`.
- **Build:** `npm run build` (tsc typecheck + esbuild bundle → `dist/src/code.js`). `ui.html` is
  **not compiled** — verify every `<script>` with `node --check`. Build after editing `src/*.ts`.
- **No `eval` in the plugin sandbox** → custom "Code" buttons run a JSON recipe (`{ops:[...]}`),
  not raw JS. See `runScript`/`applyScriptOp` in code.ts.
- **Persistence:** `clientStorage` keys `uiPos, lightTheme, toolOrder, customTools, removedTools,
  hiddenSeed, wfTheme, artTaskKey, masterTarget, mcpSettings, figmaToken, uiFlags`; per file:
  pluginData `boosterProject` (the project's functions and shown/hidden buttons). `reset-all` restores the default toolbar row —
  **Clawd · Wrap · Align · ←/→ · Find · Replace · BG · Art · Comp · Translate** — and hides the rest
  (540px/Dev/Zero/Out/Grid/Audit/Radius/Styles/Fill) in the Functions add-list; **Ask AI** shows only
  while MCP is on. **Art** and **Comp** are *smart buttons*
  (`cmd:'__art'` / `'__comp'`) that open flyouts — Art▸ = Art-sizing / 1px / 2.67x (`ART_ACTIONS`);
  Comp▸ = Create / Comp+ / Pick / Attach / Swap all / Detached / Unused (`COMP_ACTIONS`). Both render via
  `renderActionMenu(actions)`; see docs/CLAUDE.md §4.

## Conventions
- **Don't use browser-preview tools** — the user verifies in Figma. (For UI logic you may simulate
  ui.html's script in Node with a mock `document`/`parent`.)
- **Commits:** author `necrondesign` (the GitHub noreply e-mail from `git log`) — never add an AI co-author.
- **UI rows:** buttons are `tool-btn` 64×50; back/close is `backButton()` (22×50, ✕, like the expand
  arrow); text fields are `.bar-input` (50 px). See docs/CLAUDE.md §4.
- Clawd animations are MIT (clawd-tank) — keep `THIRD_PARTY_NOTICES.md` + the credit comment in `ui.html`.
- Figma mockups live on **Page 2** of the plugin's mockup file (component-based; see docs/CLAUDE.md §7).
