# Figma Booster — Architecture & Logic (agent guide)

Authoritative reference for the **Figma Booster** Figma plugin. Read this before changing
`src/code.ts` or `ui.html`. Reflects the current state of the code.

**The audit (Find / Fix / Radius / Clean) has its own document: [`AUDIT.md`](AUDIT.md).**
Read it before touching `auditNode`, `collectFindings`, `requestAuditComments`,
`runAuditFix`, or the `postComments` / `cleanComments` / `spellCheck` blocks in `ui.html`.
It holds the rules, the thresholds, the comment protocol, and — importantly — the reasons
behind the deliberate differences from the source checklist. Those reasons are not
recoverable from the code.

---

## 1. Build & workflow

- **Plugin sources:**
  - `src/code.ts` — plugin sandbox (the "main thread").
  - `src/mcp-commands.ts` — Cursor Talk to Figma command handlers, bundled into the sandbox.
    Vendored from the MIT-licensed upstream; analytics and its second plugin bootstrap are removed.
  - `ui.html` — the UI iframe. **Not compiled** — `manifest.json` references it directly.
  - `tools/mcp-socket.mjs` — local Node.js WebSocket relay; no Bun required. It also detects which
    agent joined (`tools/agent-detect.mjs`) and tells the plugin.
  - `tools/booster-mcp.mjs` — the Booster MCP server: agent functions (`booster_*` tools) + agent id.
  - `tools/claude-terminal.mjs` — the relay's Claude terminal: a real `claude` in a `node-pty` pseudo-terminal,
    one session per channel + file that outlives the plugin's socket; first open is approved in a macOS
    dialog (token). See docs/MCP.md → Claude terminal.
  - `tools/build-xterm.mjs` — `npm run build:xterm`: inlines xterm.js + the fit addon into `ui.html`
    (between `<!-- xterm:start -->` / `<!-- xterm:end -->`).
  - `tools/relay-service.mjs` — `npm run relay:install|uninstall|status`: the relay as a macOS LaunchAgent.
  - `tools/build-pets.mjs` — inlines agent pet sprite sheets from `pets/` into `ui.html`.
- **Build:** `npm run build` (= strict `tsc --noEmit` + esbuild IIFE bundle, target ES2017) →
  `dist/src/code.js`.
  - After editing **src/*.ts** → run `npm run build`.
  - After editing **ui.html** → **no build**; verify every script block with
    `node --check` (extract `/<script>([\s\S]*?)<\/script>/`). It is plain browser JS.
- **manifest.json:** `main: dist/src/code.js`, `ui: ui.html`, `networkAccess` allows
  `translate.googleapis.com`, `api.figma.com`, and `ws://localhost:3055` for MCP.
- **Verifying:** the owner checks in Figma. **Do NOT use browser-preview
  tools** unless asked. For UI logic you can simulate `ui.html`'s script in Node with a
  mock `document`/`parent` (see how prior sessions tested `composeTools`/pet logic).
- **Commits:** never add an AI co-author — author `necrondesign` (GitHub noreply e-mail from `git log`).

---

## 2. Two-context architecture (critical)

| | `src/code.ts` (sandbox) | `ui.html` (iframe) |
|---|---|---|
| Has | `figma` API, clientStorage | DOM, `fetch`, `eval` |
| Lacks | DOM, `eval`, `Function`, `fetch` to most hosts | the `figma` API |
| Role | mutate the document, persist state | render toolbar/panels, user input |

They communicate **only** via messages:
- UI → plugin: `parent.postMessage({ pluginMessage: { type, ... } }, '*')` (UI helper `post(type, extra)`).
- plugin → UI: `figma.ui.postMessage({ type, ... })`, received in `window.onmessage`.

**Consequence:** you cannot run arbitrary user JS in the plugin (no `eval`). The "Code"
custom button therefore uses a **JSON recipe** interpreted by a whitelist (see §6).

---

## 3. Message protocol

**UI → plugin** (handled in `figma.ui.onmessage` switch in code.ts):
- Tools: `wrap-selection` / `wrap-selection-light`, `fix-selection` / `fix-selection-light`,
  `align-sections`, `frame-540`, `expand-section` / `expand-section-left`, `find-similar`,
  `replace-instance`, `sync-background`, `frame-border`, `create-art-block`, `toggle-dev-status`,
  `move-to-zero`. `sync-background` exports the render root with the selection hidden, asks UI to
  sample the exact centre pixels, then replaces the first fully opaque solid base fill.
- Layout helpers: `grid-layout`, `make-component`, `custom-absolute`, `slice-267`.
- Master-style component tools: `create-component-from-objects`, `pick-target`, `attach-to-target`,
  `bulk-swap-to-target` (see §5).
- Custom buttons: `custom-fn` `{fn, script}` (only `fn:"__script"` is used now → runs the recipe).
- Translation: `run-translation` `{target}` → plugin replies `start-api-call`; UI fetches Google
  Translate, sends back `apply-data` `{results}`.
- State get/save: `get-order`/`save-order`, `get-theme`/`save-theme`, `get-custom`/`save-custom`,
  `get-removed`/`save-removed`, `get-wf`/`save-wf`, `set-pos`, `reset-all`. (`pick-target` persists
  the chosen target in `clientStorage` key `masterTarget`; `reset-all` clears it.)
- MCP: `get-mcp-settings` / `save-mcp-settings` (persisted key `mcpSettings`),
  `get-mcp-context` → `mcp-context` `{fileKey,fileName}`, and
  `execute-command` `{id,command,params,targetFileKey}` → `executeMcpCommand` in `src/mcp-commands.ts`.
  The UI sends `register` with the file metadata after joining; the relay uses it for `list_files`
  and per-file routing.
- Window: `resize` `{width,height}` (robust: missing dim keeps previous, clamps ≥1), `notify`.

**plugin → UI** (`window.onmessage`): `status` (button flash), `selection-info`
(`{count,hasSection,hasFrames,allDark,hasAny,textCount}` → drives enable rules),
`order`, `theme`, `custom`, `removed`, `wf`, `pos`, `start-api-call`, `start-bg-sample`
(PNG + absolute centre points → UI canvas), `mcp-settings`, `command-result`, `command-error`,
`command_progress`. UI → plugin: `bg-sample-result` `{pixels}` / `bg-sample-error`.

**MCP transport:** `ui.html` owns the outgoing `ws://localhost:3055` socket and a persistent random
channel. It joins `tools/mcp-socket.mjs`, forwards commands to the sandbox, and sends results back.
The external `cursor-talk-to-figma-mcp` stdio server joins the same channel. See `docs/MCP.md`.
On join the relay sends the plugin `{type:'system', message:{features:{terminal}, figmaMcpServer, node}}`
(`mcpRelayInfo`; Config uses the paths). **Claude terminal** (`openClaudeTerminal`, opened by a click on the pet or the Claude button; state in `term`):
plugin → relay `term_open {token, cols, rows}` / `term_input {data}` / `term_resize` / `term_kill` / `term_context {context}`;
relay → plugin `term_data` / `term_ready {fresh, cwd}` / `term_pairing` / `term_paired {token}` /
`term_exit` / `term_detached` / `term_error` (`termOnMessage`). The token and window size (only after a drag) are saved in
`mcpSettings` (`termToken, termW, termH`). **Figma context:** UI → sandbox `figma-context-watch {on}` /
`get-figma-context` (polled every 3 s while the terminal is ready); sandbox → UI `figma-context {context}`
(`figmaContext()` in code.ts: file, page, selection with `path` of parent names, frames in the viewport);
the UI forwards changes as `term_context`, the relay writes them to a file that a `UserPromptSubmit` hook
prints into every prompt. A socket closed with code 4000 (another plugin window took
the file) does not auto-reconnect.

---

## 4. `ui.html` — toolbar & UI logic

### Tool model
- `TOOLS` (const) = built-in tool defs, in render order: `wrap`(primary, with dark-theme checkbox),
  `align`, `540`, `expand`(group of two chevron minis), `find`, `replace`, `art`(label **"Art"**,
  `cmd:'__art'` — **smart button**, opens the art-actions flyout), `dev`, `zero`, `component`(label
  **"Comp"**, `cmd:'__comp'` — **smart button**, opens the component-actions flyout), `custom`,
  `greed`(label **"Grid"**, cmd `grid-layout`), `translate`(`__translate`→language picker, placed
  last so it renders after the smart buttons), and `settings`(`settingsBtn`).
- `COMP_ACTIONS` / `ART_ACTIONS` (const) = flyout sub-actions revealed by the smart **Comp** / **Art**
  buttons — **not** standalone toolbar tools.
  - COMP_ACTIONS: `Create`(`make-component`), `Comp+`(`create-component-from-objects`),
    `Pick`(`pick-target`), `Attach`(`attach-to-target`), `Swap all`(`bulk-swap-to-target`).
  - ART_ACTIONS: `Art`(`create-art-block`), `1px`(`frame-border`), `2.67x`(`slice-267`).
  - Both rendered by `renderActionMenu(actions)` (see Panels); each carries a `rule` so `applyEnable()`
    greys it live vs the selection.
- **Default toolbar (after reset):** Clawd · Wrap · Align · ←/→ · Find · Replace · Art · Comp ·
  Translate. Everything else starts hidden (see `DEFAULT_HIDDEN` below). The Art/export ops live inside
  Art's flyout; the 4 Master ops live inside Comp's flyout.
- `composeTools()` returns the render list: **Clawd pet (id `claude`) first** →
  built-ins + custom tools (ordered by `savedOrder`) → `settings` last.
- State (module-level lets, persisted in clientStorage):
  - `customTools` — `[{id, name, icon, fn:'__script', script}]` (user "Code" buttons).
  - `removedIds` — hidden built-in ids; **seeded with `DEFAULT_HIDDEN = ['540','dev','zero','custom',
    'greed']`** so those tools are hidden by default and live in the Functions add-list. Reset
    re-seeds it. (To change the default row, edit this list — a built-in tool is visible-by-default
    iff its id is *not* in it. `art` and `component` are visible = the smart Art / Comp buttons;
    `1px`/`x267`/the 4 Master ops aren't in TOOLS at all — they live only inside the flyouts.)
  - `savedOrder` — persisted tool order (settings & pet excluded).
- `buildToolbar()` iterates `composeTools()`, skips `removedIds`, renders each tool;
  `applyEnable()` toggles `disabled` per `RULES[dataset.rule]` against `selInfo`.

### Collapse / expand
- `body.open` toggled by the ▸ arrow. Collapsed shows the first 3 reorderable tools (`shown<3`)
  + arrow; expanded shows all. Width is dynamic via `fitSize()`.

### Reorder (edit) mode
- `toggleEdit()` → `body.edit`; tools wiggle, become drag-handles (`makeDraggable` + pointer
  events + `#drop-line`). Each shows a **✕ delete badge** (`addDeleteX`→`deleteTool`):
  deleting a built-in adds it to `removedIds`; deleting a custom removes it from `customTools`.
  The gear becomes a ✓ to save+exit. Pet is excluded from reorder (not draggable).

### Panels (replace `#bar`; each "back" returns to **Settings**)
- **Row patterns (keep them):** every button is a `tool-btn` 64×50 (icon top-left, label bottom-left);
  back / close is `backButton(kind, onclick, title)` → `.back-btn`, a copy of the expand/collapse
  `.arrow-btn` (22×50, transparent, muted, 16 px stroke icon) with the ✕ icon (`CLOSE_SVG`) —
  `'close'` returns to the toolbar, `'back'` goes one level up (Settings, languages), same icon.
  ✕ is the only close/back icon in the plugin, panel headers (`.faq-back`) included; only the
  expand / collapse arrow keeps its chevron;
  a text field in a row is `.bar-input` (50 px high, `--btn` fill, 6 px radius, blue focus border).
  Answer buttons (Yes/No, Allow/Decline, Save/Clear) keep their labels. Panels with a header (FAQ,
  Functions, Log) use the 24×24 `.faq-back`, also with ✕.
- **Settings** (`openSettings`): position picker (5 zones) + `Functions` · `Theme` · `Reorder` ·
  `Token` · `MCP` · `FAQ` · `Reset` + Back(✕). Width hugs content.
- **MCP** (`openMcpPanel`): **one row of tiles in `#bar`** (body classes `settings mcp-row`), so the
  window keeps the toolbar height and only the width changes. Tiles: status (Connect/Disconnect,
  port and full status in the tooltip), channel (copy), New channel, Access **Read only** (default) /
  **Edit**, Log, Config (both MCP servers), Help (FAQ
  → MCP), Back. Persistent CSPRNG channel (26 chars; shorter saved ones are renewed on load).
  Auto-connects when enabled; retries every 5 s.
  Every socket command goes through `mcpGate`: `MCP_READ` runs; other commands are refused in read mode;
  in edit mode `MCP_CONFIRM` commands wait for Allow in the `#mcp-confirm` overlay — a row of toolbar
  height, ≥460 px wide (60 s → declined). `booster_*` commands (agent functions, see §6) are handled
  in the UI: `BOOSTER_READ` answer at once; `BOOSTER_CHANGE` need Edit + Allow and are validated
  before the prompt (`boosterPlan`); `booster_run_function` sends the saved recipe to the sandbox as
  the internal `booster_run_script`, which the gate refuses when it comes from the socket.
  The relay (`tools/mcp-socket.mjs`) accepts only no Origin, `null` and `https://*.figma.com`
  (`MCP_ALLOWED_ORIGINS` adds more) and logs channels masked. See `docs/MCP.md` → Security.
- **Functions** (`openCreate`, title "Functions"): top = **"Add back removed"** chips (re-add hidden
  built-ins) ; **"Code (JSON)"** button → reveals **Name + Script(JSON)** fields. Select a chip OR
  fill Code, then **"Add function"** (footer). Code buttons get `icon:'code'`, `fn:'__script'`.
  `sizePanel()` fits the window to content (consistent 16px padding).
- **Claude** (`openClaudeChat`, toolbar id `claude-chat`, cmd `__claude`): chat in the `#faq` container
  (body classes `faq claude`, 480×460): header (status, Read only/Edit, New chat), messages
  (`claudeChat.messages`: user · claude · tool · error · info), footer (selection hint, textarea, Send/Stop).
  Opening it turns MCP on and connects. State lives for the plugin session; `claudeChat.session` is the
  Claude Code session id used for `--resume`.
- **FAQ** (`openFaq`): header + scrollable list (scrollbars hidden) + description.
- **Reset dialog** (`openResetDialog`): compact prompt + Yes/No.
- **Translate** (`renderLangs`): replaces toolbar with 9 language flags + Cancel.
- **Smart-button flyouts** (`renderActionMenu(actions)`, triggered by the `art`→`__art` and
  `component`→`__comp` cmds in `onTool`): replaces the toolbar with the given actions list
  (`ART_ACTIONS` or `COMP_ACTIONS`) + a ✕ back. Reuses the compact `lang` marker class; **stays open**
  after an action (so you can chain e.g. Pick → Attach / Swap all) — ✕ calls `buildToolbar()` to
  return. Buttons carry `data-rule`, so `applyEnable()` keeps them in sync with the live selection
  (e.g. Pick/Swap all disable unless exactly one node is selected).

### Window sizing
- `fitSize()` measures `#bar` and posts `resize {width, height}` (skips if bar hidden).
- Panels post their own size (FAQ 560×420; Settings/Reset/MCP row hug content at toolbar height;
  Functions fits its content).
- code.ts `resize` handler keeps the previous dimension when one is omitted (never `undefined`).

### Persistence keys (clientStorage)
`uiPos`, `lightTheme`, `toolOrder`, `customTools`, `removedTools`, `wfTheme`, `artTaskKey`,
`masterTarget` (the Pick target: `{id, key, name}`), `mcpSettings` (`{enabled,channel,mode,pet}`, mode `read`|`edit`, pet `auto`|agent id), `figmaToken`,
`uiFlags` (one-time notices, e.g. `googleOk`), `hiddenSeed` (see `NEW_HIDDEN_BY_SEED`).
In the **file** (not clientStorage): `figma.root` pluginData `boosterProject` =
`{functions, show, hide}` — the project's toolbar set (`project` in ui.html; `isHidden(id)` = project
show/hide first, then the personal `removedIds`; `agent` (Ask AI) is hidden while MCP is off).
**Reset** (`reset-all`) deletes the first six + `masterTarget` + `mcpSettings` + `figmaToken` + `uiFlags` and posts defaults back
to the UI (`removed` → re-seeds DEFAULT_HIDDEN; `wf` → true; MCP → disabled and disconnected).

### Pet: Clawd and the agent pets 🦀
- **Which pet:** `petAgent()` = the choice in **Settings → Pet** (`openPetPicker`, previews via `petPreview`, saved
  in `mcpSettings.pet`), or (Auto) the agent on the MCP channel
  (`petDetected`, from the relay's `{type:'system', message:{agent, source}}` or `booster_hello`),
  else Claude. Agents: `PET_AGENTS` claude/deepseek/kimi/qwen/chatgpt. All animations go through
  `petShow(state)` with states `idle · react · pet · expand · collapse · settings`.
- **Clawd** = `CLAWD_STATES` (templates below). **Other agents** = `window.__BOOSTER_PETS` (filled
  by `npm run build:pets` from `pets/<agent>/`, see `pets/README.md`). All four pets are original SVG
  sets in Clawd's style (≤4 colours, Clawd's grid), generated by `pets/make-pets.mjs`, stored gzipped,
  unpacked by `petUnpack()` into `PET_SVGS` and shown by `svgShow()`. Codex-format sprite sheets are
  still supported (`sheetShow()`, `SHEET_STATES`) but none is used. An agent without a pet shows Clawd
  (its tooltip says so).
- First toolbar block; not draggable; deletable via ✕ (→ appears in Functions add-list as "Clawd").
- 14 animation **`<template>`s** in `ui.html` (authentic Clawd SVGs, CSS keyframes inside;
  viewBox normalized to `-8 -11 31 30`). Shown one at a time via `clawdShow(tplId)`.
- `CLAWD_STATES` + triggers:
  - `idle` (idle-living/sleeping/wake) — random rotation every ~9–14s (`petIdleLoop`).
  - `react` (working-typing/building/builder/wizard) — random on **any tool click** (`petReact`, hooked in `onTool`/`onWrapFix`).
  - `pet` (eureka/notification/dizzy) — random on **tapping the pet** (`petPlay`) and when a new agent is detected.
  - `expand` = crab-walking (marches right, ×2 fast, ~1s) on **expand**; `collapse` = going-away on **collapse** (`petGesture`).
  - `settings` = working-overheated, shown on **return from Settings** (panel hides the pet while open).
- **Licensing:** animations adapted from `github.com/marciogranzotto/clawd-tank` (MIT). See
  `THIRD_PARTY_NOTICES.md`. "Clawd" is Anthropic's mascot — MIT doesn't grant brand rights;
  not affiliated with Anthropic. Keep the credit comment in `ui.html` `<head>`.

---

## 5. `src/code.ts` — features (each operates on the current selection)

- `wrapToNewSelection(withDark)` — Wrap: align selected frames into a Section (+ dark copies if a
  Dark variable mode exists); `fixSelection(withDark)` — re-align an existing Section.
  `findDarkMode()` finds a "Dark" variable mode (used by both).
- `alignSections()` — lay sections in a row. `frame540()` — wrap in 540px auto-layout.
- `expandSectionGrow(dir)` — duplicate a frame / grow a section (row-aware).
- `replaceWithInstance()` — replace selection with a copy of the reference (last-added). `lastAddedId`
  tracked in `trackLastAdded` on `selectionchange`.
- `findSimilar()` — select same-name/size nodes. `frameWithBorder()` — 1px slicing frame.
- `createArtBlock()` — ArtTask sizing (×3) + green arrow; `findArtTaskComponent` / `findIconTags` / `findTextNodes`.
- `toggleDevStatus()` — Ready-for-Dev. move-to-zero — `(0,0)`.
- **Layout and component helpers:**
  `gridLayout()`, `makeComponents()`, `customIgnoreAutoLayout()`, `scaleSelection267()` (slice ×2.67).
- **Master-style component tools** — reimplemented from the *documented behaviour* of the paid
  "Master" plugin (dominate.design); no proprietary code was used, features aren't copyrightable.
  Single-file only (cross-file "move between files" isn't possible in the sandbox and was skipped).
  - `createComponentFromObjects()` (**Comp+**) — builds one master from the first selection via
    `buildMasterFrom()` (frames convert in place → structure preserved; other nodes get wrapped,
    `wrapped=true`), parks it left of the selection, then replaces every selected object with an
    instance, copying overrides via `copyOverridesTree()`.
  - `pickTarget()` (**Pick**) — stores the selected component / instance's main component in
    `clientStorage.masterTarget` `{id, key, name}`. `resolveTarget()` resolves it back (local `id`
    first, then `importComponentByKeyAsync(key)`; COMPONENT_SET → `defaultVariant`).
  - `attachToTarget()` (**Attach**) — selected instances → `swapComponent(target)`; frames/groups →
    a fresh `target.createInstance()` + `copyOverridesTree()`, original removed.
  - `bulkSwapToTarget()` (**Swap all**) — `figma.root.findAllWithCriteria({types:['INSTANCE']})`,
    match by source `mainComponent.id` (a COMPONENT_SET matches all its variant ids), `swapComponent`
    each to the picked target. File-wide.
  - `copyOverridesTree(src,dst)` — parallel index-walk of two subtrees (needs matching layer order &
    hierarchy). Copies **only when changed** (so token-bound paints round-trip and no no-op overrides
    are recorded): text `characters` (loads fonts first), `fills`/`strokes` (JSON round-trip keeps
    `boundVariables`), `visible`, and nested-instance `swapComponent`. Depth-capped at 60.
    Non-dynamic-page plugin → uses sync `.mainComponent`.
- **BG Sync** (`sync-background`) — replaces the first fully opaque SOLID fill with the rendered colour
  exactly under the centre. A directly selected button/block is used as-is; a selected frame/container is
  searched for **every** layered descendant button/block (at least two fills). Targets are hidden and
  processed through temporary transparent probe frames exported with `contentsOnly:false`, so Figma
  renders every overlapping layer in each region — images, gradients, alpha and their composite.
  Nearby targets are grouped into ≤512×512 probes and processed as a queue. `ui.html` reads centre
  pixels through canvas, then the plugin restores visibility and writes the new base colours.
  Overlay fills, gradients, strokes and children are untouched.
- Translator: `run-translation` collects TEXT nodes → UI fetches Google Translate → `apply-data`
  loads fonts and writes translations.
- `sendStatus(text,status)` — notify + flash the clicked toolbar button.

---

## 6. Custom "Code" buttons — JSON recipe (no eval)

A Code button stores `script = { target?, where?, ops: [...] }`. `runRecipe()` picks the nodes
(`target`: `selection` (default) · `children` · `descendants`; `where`: `{type, name}` filter; ≤5000
nodes) and runs each op on each via `applyScriptOp()` (whitelist — **safe, no eval**). Ops:
`move{dx,dy}` · `pos{x,y}` · `resize{w,h}` · `opacity{value}` · `rotate{deg}` · `corner{value}` ·
`fill{color,opacity}` · `stroke{color,weight}` · `visible{value}` · `lock{value}` ·
`rename{name}` · `text{value}` · `cmd{command,params}` — any MCP command from `executeMcpCommand`.
Tokens `{w} {h} {x} {y} {i} {id} {name}` in names, texts and cmd params (a param that is exactly
`"{w}"` etc. becomes a number). A failed step no longer vanishes: `runRecipe` counts failures and
keeps the first five messages (the toolbar shows the first; an agent gets all).

**Per-file sets.** Agent functions default to `scope: 'project'` (saved in the file's pluginData);
`allFunctions()` merges personal `customTools` and `project.functions`. Functions panel: **Export**
copies `{booster:1, functions, show, hide}`, **Import** adds such a set to the file.

**Ask AI / Log.** `renderAskAgent()` queues `agentTasks` with a `get-selection-brief` from the sandbox;
`booster_get_tasks` / `booster_task_done` (in `BOOSTER_READ`) hand them out and close them. Every
changing command is recorded by `mcpLogAdd` / `mcpLogDone` (`mcpLogEntries`, 200, session only);
`openMcpLog()` shows them in the `#faq` panel, a row click posts `focus-nodes`.

**Other tools added with them:** Fill ▸ (`FILL_ACTIONS`, `fillTexts`/`fillValue` in code.ts),
Translate's offline **Pseudo** language (`pseudoText`), Comp ▸ **Detached** (`dsDetached`) and
**Unused** (`dsUnused`, deletes only unused local styles on a second press), Audit rule **B07**
(`contrastFinding`). Translate and Fill write text through `replaceTextKeepingStyles` (styles per
range) and skip hidden / locked layers (`findTranslatableTextNodes`).

**Agent functions.** `tools/booster-mcp.mjs` gives an agent `booster_join`, `booster_recipe_help`,
`booster_list_functions`, `booster_save_function`, `booster_remove_function`, `booster_set_toolbar`
(show/hide built-ins such as 540/Dev/Zero/Grid per project) and `booster_run_function`. Saved
functions are ordinary `customTools` entries with `id: 'agent-…'`, `by: <agent>`, `description`
(tooltip). In the UI, `RECIPE_OPS` and `RECIPE_COMMANDS` are the whitelist checked before the person is
asked; a recipe with a `MCP_CONFIRM` command is flagged in the prompt.
To add an op: extend `applyScriptOp`, `RECIPE_OPS` and the `SCRIPT_HINT` string in ui.html, and
`RECIPE_HELP` in `tools/booster-mcp.mjs`.

---

## 7. Figma mockups (the plugin's mockup file, Page 2)

Component-based, built via the Figma `use_figma` MCP tool. See memory `project_figma_mockups`.
- Section **"Booster Components"**: `icon/*` (26 outline icon components) + `btn/*` (button components,
  each containing an icon instance) + `btn/clawd`/`btn/expand`/`btn/arrow`.
- Board **"Figma Booster — UI"** (dark) + **"Figma Booster — UI · Light"**: 9 state tiles each,
  assembled from `btn/*` instances. Variable collection **"Figma Booster Tokens"** (Dark/Light modes).
- **Gotchas:** wrap `use_figma` code in try/catch + `let out=null` (strict mode rejects undeclared
  assignment); `createNodeFromSvg` returns a FRAME with a default fill → clear the wrapper's fill,
  keep only strokes for outline icons; pass full `<path d="...">`, never raw path data; nodes that
  visually overlap a SECTION get auto-adopted into it; `clone()` can land on the wrong page — set
  `figma.currentPage`/`appendChild` to the intended page.

---

## 8. Conventions

- Match surrounding code style (compact, vanilla). ui.html uses CSS variables + `body.light` for theme.
- Icon set is the `IC` map in ui.html (`S(d)` builds an 18×18 outline SVG). New icon → add to `IC`.
- Keep this doc and `THIRD_PARTY_NOTICES.md` current when adding features/assets.
- **This file + the root `CLAUDE.md` are the source of truth** for the plugin.
