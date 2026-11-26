STATUS: DONE (architecture and features slice; handler bodies of the toolbar tools were not read in depth)

| # | claim | source | fact/inference | conf |
|---|---|---|---|---|
| 1 | Manifest: main=dist/src/code.js, ui=ui.html, editorType figma, capabilities [], enablePrivatePluginApi true, id "1234567890" (placeholder-looking) | manifest.json:3-17 | fact | high |
| 2 | networkAccess allows translate.googleapis.com, api.figma.com, ws://localhost:3055, with a stated reason | manifest.json:9-16 | fact | high |
| 3 | Build is `tsc --noEmit` plus esbuild IIFE (ES2017) of src/code.ts only. ui.html is not built. Scripts: build:dict, mcp:socket, mcp:server | package.json:6-11 | fact | high |
| 4 | Dependencies are all devDependencies. The MCP stdio server is the npm package `cursor-talk-to-figma-mcp` ^0.3.5. `ws` is used by the relay. `@modelcontextprotocol/sdk` and `zod` are pinned via overrides | package.json:17-30 | fact | high |
| 5 | Sandbox opens the UI at 250x62 with themeColors | src/code.ts:1483 | fact | high |
| 6 | Sandbox sends `selection-info` on every `selectionchange` | src/code.ts:1528-1546, 1559-1562 | fact | high |
| 7 | Single UI-to-sandbox entry: `figma.ui.onmessage` switch | src/code.ts:4128-4477 | fact | high |
| 8 | UI-to-sandbox types, tools: sync-background, wrap-selection(-light), fix-selection(-light), align-sections, expand-section(-left), replace-instance, find-similar, toggle-dev-status, move-to-zero, create-art-block, frame-border, frame-540, grid-layout, make-component, custom-absolute, slice-267, create-component-from-objects, pick-target, attach-to-target, bulk-swap-to-target, custom-fn | src/code.ts:4130-4348 | fact | high |
| 9 | UI-to-sandbox types, audit and comments: run-audit, run-audit-fix, audit-fix-radius, clean-comments, styles-fix, styles-delete, save-figma-token, get-figma-token, spell-result, clean-found, clean-done, comments-ack, comments-done | src/code.ts:4176-4274 | fact | high |
| 10 | UI-to-sandbox types, state: get/save-order, theme, wf, custom, removed, mcp-settings, get-mcp-context, set-pos, reset-all, resize, notify, execute-command, run-translation, apply-data, bg-sample-result, bg-sample-error | src/code.ts:4139-4162, 4349-4475 | fact | high |
| 11 | Sandbox-to-UI types: status, selection-info, pos, order, theme, custom, removed (with seed), wf, mcp-settings, mcp-context, command-result, command-error, figma-token, start-api-call, apply-data-success, translate-error, start-comments, start-clean, start-spell | src/code.ts:19, 1510, 1537, 2584, 2599, 2636, 4141-4468 | fact | high |
| 12 | `start-bg-sample` is handled in the UI. `command_progress` is forwarded by the UI to the socket. The senders of both live in code.ts:4023 and mcp-commands.ts:43; I did not open them | ui.html:3908, 3923; src/code.ts:4023; src/mcp-commands.ts:43 | inference (sender side) | medium |
| 13 | UI helper `post(type, extra)` wraps `parent.postMessage({pluginMessage}, '*')`. Receiver is `window.onmessage` | ui.html:2632, 3892-3894 | fact | high |
| 14 | UI owns the MCP WebSocket to ws://localhost:3055. Port is the constant MCP_PORT=3055 | ui.html:3161, 3253 | fact | high |
| 15 | Channel is a 10-char id built with `Math.random` (not a CSPRNG). It is persisted via `save-mcp-settings` | ui.html:3172-3177; src/code.ts:4149-4155 | fact | high |
| 16 | The UI forwards every incoming `payload.command` to the sandbox as `execute-command`. There is no UI-side command allowlist. The sandbox filters only by `targetFileKey` | ui.html:3276-3281; src/code.ts:4161-4175 | fact | high |
| 17 | MCP bridge auto-reconnects every 5 s while enabled. It is auto-started when saved settings say enabled | ui.html:3287-3289, 3909-3915 | fact | high |
| 18 | The "Copy MCP config" snippet pins `npx -y cursor-talk-to-figma-mcp@0.3.5` | ui.html:3198-3202 | fact | high |
| 19 | `executeMcpCommand` is a switch with 43 `case` entries (get_document_info through set_parent). The default case throws "Unknown command" | src/mcp-commands.ts:53-193 | fact | high |
| 20 | docs/MCP.md says "40 tools". The sandbox switch has 43 commands. The relay also handles `list_files` itself. The external server's tool list was not inspected | docs/MCP.md:3 vs src/mcp-commands.ts:55-190 | fact (count mismatch); inference (cause) | medium |
| 21 | The command set includes destructive and wide-reach ones: delete_node, delete_multiple_nodes, set_parent, set_image_fill, set_instance_overrides, set_default_connector | src/mcp-commands.ts:85-87, 130, 175, 183, 189 | fact | high |
| 22 | Relay binds to 127.0.0.1 by default (HOST/PORT env). Channel regex is `^[a-zA-Z0-9_-]{1,80}$` | tools/mcp-socket.mjs:8-9, 64-66 | fact | high |
| 23 | Relay is a pub/sub by channel with no auth. Any local client that knows the channel can send commands. A `register` for an already-seen fileKey closes the older socket | tools/mcp-socket.mjs:77-81, 85-130, 158-223 | fact | high |
| 24 | Relay's HTTP endpoints: `/health`, `/files?channel=` (lists fileKey and fileName), and a fallback page with `Access-Control-Allow-Origin: *` | tools/mcp-socket.mjs:132-155 | fact | high |
| 25 | docs/MCP.md has a Security section acknowledging that anyone who can reach the relay and knows the channel can issue commands | docs/MCP.md:107-109 | fact | high |
| 26 | Toolbar TOOLS: wrap, align, 540, expand (two minis), find, replace, syncbg (BG), art, dev, audit, radius, styles, zero, component, custom (Out), greed (Grid), translate, settings | ui.html:2577-2599 | fact | high |
| 27 | Smart buttons open flyouts through `onTool`: `__art` → ART_ACTIONS, `__comp` → COMP_ACTIONS, `__audit` → AUDIT_ACTIONS, `__styles` → STYLES_ACTIONS, `__translate` → language picker | ui.html:2924-2939 | fact | high |
| 28 | ART_ACTIONS are Art (create-art-block), 1px (frame-border), 2.67x (slice-267). COMP_ACTIONS are Create, Comp+, Pick, Attach, Swap all | ui.html:2602-2608, 2624-2628 | fact | high |
| 29 | Undocumented in docs/CLAUDE.md: the Audit button with Find/Fix/Clean, the Radius button, the Styles button with Fix/Delete, and the BG button in the toolbar. docs/CLAUDE.md's TOOLS list (§4) and message protocol (§3) omit the audit/comments/spell/styles messages; it only points to AUDIT.md. README documents Audit and Radius but not Styles. README's hidden-by-default list reads as 540px, Dev, Zero, Out, Grid; code hides eight | ui.html:2587, 2590-2592, 2610-2621, 2640; README.md:77-97, 114-117; docs/CLAUDE.md §3-4 | fact | high |
| 30 | DEFAULT_HIDDEN in code: 540, dev, zero, custom, greed, audit, radius, styles. docs/CLAUDE.md lists only the first five. A HIDDEN_SEED=1 migration appends newly-hidden ids for existing users | ui.html:2640-2644, 3967-3973; src/code.ts:4357-4368 | fact | high |
| 31 | The README says Find/Fix posts comments; Fix is documented as token binding plus renaming "Frame 12" frames. The UI tooltip matches | ui.html:2612; README.md:87-89 | fact | high |
| 32 | The Audit flow is: sandbox runs `runAudit`, asks the UI for spell-checking with the embedded dictionary (30 s timeout), then sends `start-comments` to the UI. The UI posts to the Figma REST API with the user's token | src/code.ts:2584, 2605-2641; ui.html:3744-3832 | fact | high |
| 33 | The Figma token is read from clientStorage `figmaToken` in the sandbox, then sent over postMessage inside the `start-comments` and `start-clean` payloads to the UI. The UI sends it as the `X-Figma-Token` header | src/code.ts:2380-2382, 2584, 2599; ui.html:3690-3691, 3754 | fact | high |
| 34 | REST calls: GET and POST `/v1/files/{key}/comments`, GET `/v1/files/{key}?depth=1` (for the version), DELETE `/v1/files/{key}/comments/{id}`. Comments are recognised by a `[booster:` or `[DA-X` marker. Cleanup is two-step (first press counts, second deletes), skips threads with replies, and retries 429 | ui.html:3665-3742, 3749-3765 | fact | high |
| 35 | Cleanup deletes comments matching the `[DA-` marker regex, i.e. comments from another checklist script, not only Booster's own. README and tooltip say only "this plugin posted" | ui.html:3678-3681; README.md:90-92 | fact (behaviour); inference (doc mismatch) | medium |
| 36 | Translate: the sandbox collects TEXT nodes under the selection and sends `start-api-call`. The UI sends each text to Google Translate (gtx endpoint, GET with the text in the query string, one request per node, sequential). `apply-data` writes translations after loading fonts | src/code.ts:4436-4475; ui.html:3834-3847 | fact | high |
| 37 | The README claims "no network call is made" for spelling. The code agrees: the spell check uses the embedded dictionary (`start-spell` is handled in the UI). tools/build-dict.mjs generates the dictionary with nspell, dictionary-ru and dictionary-en | README.md:97-98; src/code.ts:2636; tools/build-dict.mjs:2-16 | fact | medium |
| 38 | Custom "Code" buttons: JSON `{ops:[...]}` applied by `applyScriptOp`. Whitelist is move, pos, resize, opacity, rotate, corner, visible, lock, fill, stroke, rename, text (12 ops). Per-op errors are swallowed. No eval | src/code.ts:1442-1473; ui.html:3312 | fact | high |
| 39 | `runCustomFn` accepts only `fn === "__script"`. Any other fn is a no-op | src/code.ts:1477-1479 | fact | high |
| 40 | No `eval`, `new Function` or `fetch` in src. All network access is in ui.html | grep of src/ (only the clientStorage hit at src/code.ts:2382); ui.html:3666-3838 | fact | high |
| 41 | clientStorage keys in code: artTaskKey, masterTarget, uiPos, mcpSettings, figmaToken, customTools, removedTools, hiddenSeed, toolOrder, lightTheme, wfTheme, defaultConnectorId (MCP) | src/code.ts:687-711, 1329, 1509, 4140-4415; src/mcp-commands.ts:3806-4003 | fact | high |
| 42 | `reset-all` deletes uiPos, lightTheme, toolOrder, customTools, removedTools, wfTheme, masterTarget, mcpSettings. It does not delete figmaToken, artTaskKey, hiddenSeed or defaultConnectorId | src/code.ts:4399-4418 | fact | high |
| 43 | docs/CLAUDE.md's persistence list omits figmaToken, hiddenSeed and defaultConnectorId. It also says reset deletes "the first six + masterTarget + mcpSettings" while its own list of keys includes artTaskKey | docs/CLAUDE.md §4 (as quoted in the dispatcher's message) vs src/code.ts:4399-4407 | fact | medium |
| 44 | Clawd pet: 13 `<template>` elements in ui.html versus 14 claimed in docs/CLAUDE.md. The CLAWD_* registries exist. Only the template opening tags were matched, so the count may exclude non-pet templates | ui.html:303-2421 (13 hits); 2694-2699 | fact (13); inference (doc drift) | medium |
| 45 | `translate.googleapis.com` is needed by the UI. `api.figma.com` is needed for audit comments. Both are in the manifest allowlist. No other hosts were found in the UI script region | manifest.json:11-12; ui.html:3666, 3838 | fact | medium |
| 46 | Master-style tools (Pick/Attach/Swap all) are described in docs as reimplemented from documented behaviour. Pick persists `masterTarget` in clientStorage | src/code.ts:1329-1337; docs/CLAUDE.md §5 | fact (persistence) | medium |

INJECTION: none found in the files I opened.

ARCHITECTURE SKETCH
- Sandbox (src/code.ts, bundled with src/mcp-commands.ts into dist/src/code.js): holds the figma API and clientStorage. It runs all document mutations and is the only place that reads the token. It has no fetch.
- UI iframe (ui.html, unbuilt): holds the toolbar, the Clawd pet, all network calls (Google Translate, Figma REST comments), the canvas pixel sampler for BG, the spell-check dictionary, and the MCP WebSocket client.
- Relay (tools/mcp-socket.mjs): a Node WebSocket relay on 127.0.0.1:3055 that routes by channel and by fileKey.
- External MCP stdio server (npm `cursor-talk-to-figma-mcp`): joins the same channel as the AI client.
- Tool click: UI `post(cmd)` → code.ts switch → Figma API → `status` toast back to the UI.
- Translate: UI → `run-translation` → sandbox → `start-api-call` → UI fetches Google → `apply-data` → sandbox writes.
- Audit: UI `run-audit` → sandbox runs the checks and asks the UI to spell-check → sandbox sends `start-comments` with the token → UI POSTs to api.figma.com → `comments-done` → toast.
- MCP: AI client → MCP stdio server → relay (channel) → UI socket → `execute-command` → `executeMcpCommand` → `command-result` or `command-error` → UI → relay → client.

GAPS:
- Did not read the bodies of the toolbar handlers (wrap, align, grid, art, comp, BG sync, styles-fix, audit rules). Per-feature "what it does" is taken from README, tooltips and docs, not verified in code. I read the dispatch table, the custom-script ops and the translate path.
- Did not read docs/AUDIT.md, the root CLAUDE.md or THIRD_PARTY_NOTICES.md. The root CLAUDE.md was not compared with docs/CLAUDE.md.
- docs/CLAUDE.md statements were checked from the text the dispatcher pasted, not by opening the file.
- Did not enumerate the external MCP package's tool list (the "40" figure), nor what `command_progress` carries.
- Did not open ui.html lines 3340-3560 (custom-button save, FAQ, language list) or the token dialog body at line 3030. Did not check whether the UI validates custom JSON before saving.
- Did not check git history, `dist` parity or the CSS.