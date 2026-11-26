STATUS: DONE (code-quality slice; not every function body was read, see GAPS)

| claim | source | fact/inference | sev |
|---|---|---|---|
| No test script, no lint script. Scripts are only build, watch, build:dict, mcp:socket, mcp:server. | package.json:6-12 | fact | high |
| No project test or lint config found. The glob only returned node_modules tests, and the 100-result cap hid 120 matches, so absence outside node_modules is not fully proven. | Glob `*.test.*`, `.eslintrc*`, `eslint.config.*` | fact (partial) | med |
| Total sizes are code.ts 4477, mcp-commands.ts 4252, ui.html 4012, mcp-socket.mjs 259, build-dict.mjs 25 lines. | Grep `^` count | fact | med |
| tsconfig has `strict: true`, `types: []`, and includes only `src/**/*.ts`. | tsconfig.json:5,8,10 | fact | low |
| The whole of mcp-commands.ts (4252 lines) opts out of type checking with `// @ts-nocheck`. Its function params are untyped. Only `executeMcpCommand` has a typed signature, and it takes `params: any`. | src/mcp-commands.ts:1,53 | fact | high |
| The "strict tsc" claim in docs covers only code.ts. mcp-commands.ts is about half the TS code and is excluded from checks. | mcp-commands.ts:1 vs docs/CLAUDE.md §1 | inference | high |
| code.ts has 126 `any` / `as any` / `<any>` / ts-ignore matches (mcp-commands.ts has 2). Examples: `copyOverridesTree(src: any, dst: any)`, `applyScriptOp(node: any, op: any)`, `runScript(script: any)`. | Grep `: any\|as any\|...` count; code.ts:1182,1442,1459 | fact | med |
| The UI message handler is typed `{ type: string }`. Every payload field is read through `(msg as any)`, so the protocol has no schema. | code.ts:4128,4134,4150,4162 | fact | med |
| The handler is one `switch` with about 77 `case "` / `figma.ui.onmessage` matches in code.ts. That count is an upper bound, since the pattern also matches other switches. | Grep count | fact (approx) | med |
| Empty catch blocks: 33 in code.ts and 2 in ui.html. 0 in tools/ (Grep counted none). Examples: font load `try { await figma.loadFontAsync(f); } catch (_e) {}` and unguarded property writes in `buildMasterFrom`. | code.ts:63,549,1169,1175,1189,1199-1218,1240-1242 | fact | med |
| The empty catches in the font-load and override-copy paths (1165-1242) silently skip failures. The user sees "success" with partial results. | code.ts:1165-1218 | inference | med |
| Large functions in code.ts, by span to the next top-level function: `auditNode` 1972-2270 (about 300 lines), `wrapToNewSelection` 143-300 (about 157), `runAudit` 2641-2752 (about 110), `stylesFix` 3801-3916 (about 115), `requestAuditComments` 2503-2594 (about 90). Spans, not read bodies. | code.ts function list | fact (spans) | med |
| In mcp-commands.ts, `scanTextNodes` spans 1898-2134 (about 235 lines) and `setMultipleTextContents` 2309-2579 (about 270). `createConnections` 3983-4183 (about 200) and `deleteMultipleNodes` 2970-3171 (about 200) are also long. | mcp-commands.ts function list | fact (spans) | low |
| `executeMcpCommand` is a giant switch from line 53 to line 198 (about 145 lines) that dispatches by string name. | mcp-commands.ts:53-198 | fact | low |
| Duplicated helpers across files: `findTextNodes` (typed, code.ts:300; async with a different signature, mcp-commands.ts:2231), `rgbToHex` (code.ts:1750) vs `rgbaToHex` (mcp-commands.ts:237), and `hexToRgb` (code.ts:1422). Hex/RGB conversion is likely repeated in both files. | Grep `function \w*(findTextNodes\|hexToRgb\|...)` | fact (names) / inference (duplication) | low |
| code.ts has 77 module-level `let`/`var` matches. In the sections I opened, the bg-sync job queue and audit/styles caches live in module state, e.g. `resetStylesCaches()` at 3255. The 77 count is not broken down by what each variable holds. | Grep `^let \|^var ` count; code.ts:3255 | fact (count) / inference (mutable globals) | med |
| `manifest.json` has no `documentAccess` field, so the plugin runs in the legacy sync document mode. code.ts:2749 has a comment that the id-based variant "falls under documentAccess: dynamic-page", yet the manifest never sets it. | manifest.json:1-18; code.ts:2749 | fact | med |
| Figma's current policy on new plugins needing `dynamic-page` was not checked. Treat it as unverified from memory (inference). | n/a | inference | med |
| Sync-mode consequence: `figma.root.findAllWithCriteria({types:["INSTANCE"]})` (`bulkSwapToTarget`) walks every page of the file. `documentVariableUsage` loops `figma.root.children` (code.ts:3121). The `getNodeByIdAsync` count is 10 in code.ts and 47 in mcp-commands.ts. Sync `getNodeById(` has 0 matches, so the async API is used consistently. | code.ts:1408,3121; Grep counts | fact | med |
| mcp-commands.ts has 58 matches for node lookup / `findAll` / `figma.root` / style lookups. Its own `findNodesByTypes` and `findTextNodes` recurse manually over node trees. | mcp-commands.ts:2231,2852; Grep count | fact (count) | low |
| `await` inside loops: Grep shows 121 `for (...) {` or await-with-loop lines in code.ts. That is imprecise and needs a manual pass. | Grep count | fact (loose) | low |
| `figma.loadFontAsync` appears 9 times in code.ts and 14 in mcp-commands.ts. The pattern for non-awaited calls (` figma.loadFontAsync` with no `await` and no other prefix) matched 0, so I found no unawaited call. | Grep counts | fact | low |
| code.ts has about 7 `.then(` / `.catch(` / `void x()` / bare call-statement matches. The pattern is too loose to count floating promises, so unhandled rejections are unproven. | Grep count | inference | low |
| ui.html has two inline script blocks of logic. Markers: `</script>` at 2518 and 4010, second `<script>` at 2521, and a long line at 2501/2519 (dictionary scripts, skipped). The handler `window.onmessage = (e) => { const msg = e.data.pluginMessage; ... }` at 3892 is a flat chain of `if (msg.type === ...)` with no `e.origin` / `e.source` check. | ui.html:2518,2521,3892-3894,4010 | fact | med |
| ui.html uses `innerHTML` 36 times. Many are template literals with variables, e.g. `<span class="btn-label">${t.label}</span>` at 2851 and 2895. The custom tool label comes from `label: c.name` at 2654, and the name is user-typed and persisted via `customTools`. No escape function was found (`function esc`/`const esc` returned nothing). | ui.html:2654,2851,2895 | fact | med |
| Risk of `c.name` in `innerHTML`: HTML injection in the plugin iframe from a stored custom-tool name. This is self-inflicted in a single-user plugin, but it is a pattern risk. Whether imported or shared recipes exist was not checked. | ui.html:2654,2895 | inference | med |
| `dist/` is committed (per dispatcher: the rebuilt dist matches). The bundle is about 303 kB. Because it must be rebuilt after every `src` edit, drift is possible. | brief; build command package.json:7 | fact (dispatcher) | low |
| `mcp:server` runs `cursor-talk-to-figma-mcp`, a devDependency pulled in via `overrides` of `@modelcontextprotocol/sdk` 1.32.2 and `zod` 4.6.7. `overrides` is the only dependency pin. The `@figma/plugin-typings` range is `^1.124.0`. No lockfile content was inspected. | package.json:17-30 | fact | low |
| package.json metadata is bare: `main: "index.js"` does not exist, description and author are empty, license is ISC. The manifest `id` is the placeholder `"1234567890"`. | package.json:5,13-15; manifest.json:3 | fact | low |
| mcp-socket.mjs defaults to host 127.0.0.1 and port 3055 (env `PORT`/`HOST` overridable) and has a heartbeat `setInterval`. | tools/mcp-socket.mjs:8-9,232 | fact | low |
| build-dict.mjs is a 25-line script. Its output feeds the roughly 1 MB dictionary script in ui.html (not opened, per the brief). The size claim is from the brief, not measured. | tools/build-dict.mjs; brief | fact (partial) | low |

TOP-5 MAINTAINABILITY PROBLEMS
1. mcp-commands.ts is entirely untyped (`// @ts-nocheck`, 4252 lines). Fix idea: remove the pragma and type incrementally per command, or replace it with `// @ts-check`-style per-function typing starting with the 10 most used commands.
2. No tests and no lint, while the plugin has about 8.7k lines of logic. Fix idea: add `eslint` and `vitest` with a mock `figma` global for the pure helpers (hex, rect, plural, layout), plus `node --check` for ui.html scripts in CI.
3. code.ts is a monolith of 4477 lines, with audit, styles, bg-sync, MCP and layout all in one file. Fix idea: split by feature into modules (`audit/`, `styles/`, `bgsync/`, `layout/`) and bundle with the existing esbuild.
4. A weakly typed message protocol (`{type:string}` plus `as any`) and an unvalidated `window.onmessage` in ui.html. Fix idea: define a discriminated union `Msg` shared by both sides, and validate `e.source === parent`.
5. 33 swallowed errors in code.ts, and 36 `innerHTML` uses in ui.html with unescaped names. Fix idea: replace empty catches with a `warn(err)` helper that counts failures and shows them in the status, and use `textContent` or an `esc()` helper for user strings.

GAPS:
- I did not read function bodies for the giant functions. Their sizes are spans between declarations.
- Performance of `findAll` over whole pages was not examined in the audit code (code.ts 1972-3900). I did not open `auditNode` or `scanTextNodes`.
- I did not open the UI script past line 3885, or the dictionary script. The ui.html size and the 1 MB dictionary cost at load (blocking parse) are from the brief and not measured.
- Dead code was not searched for (unused functions, unreferenced messages).
- I did not check the `tools/mcp-socket.mjs` body for error handling, or `tools/build-dict.mjs` content.
- I did not verify the exact empty-catch count in mcp-commands.ts (my grep covered both files, but it returned matches for code.ts and ui.html only, so mcp-commands.ts has 0 empty catches by that pattern).
- The `npm run build` and dist-match results are the dispatcher's, not mine.

INJECTION: none seen.